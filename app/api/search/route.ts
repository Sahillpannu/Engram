import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { searchCachedData } from "@/lib/email-cache";
import { getTenantIdFromPayload, corsairInstance } from "@/lib/corsair";
import { corsairRunWithRetry } from "@/lib/retry-fetch";
import { normalizeGmailDbItem, hydrateGmailMessage } from "@/lib/email-utils";

/** Spotlight search: local Postgres cache (<100ms) + optional live Corsair query. */
export async function GET(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ emails: [], events: [], contacts: [] });
  }

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const start = Date.now();

  const local = await searchCachedData(payload.id, q, 15);

  // Merge live Corsair search in background-style (single fast call)
  let liveEmails: Array<{ id: string; subject: string; from: string; snippet: string }> = [];
  try {
    const t = corsairInstance.tenant(tenantId);
    const result = await corsairRunWithRetry(() =>
      t.run("gmail.db.messages.search", {
        data: { snippet: { contains: q } },
        limit: 10,
        offset: 0,
      })
    );

    if (result.success && Array.isArray(result.data)) {
      const normalized = await Promise.all(
        result.data
          .map((item) => normalizeGmailDbItem(item))
          .filter((msg): msg is NonNullable<typeof msg> => msg !== null)
          .slice(0, 10)
          .map((msg) => hydrateGmailMessage(t, msg))
      );

      liveEmails = normalized.map((msg) => ({
        id: msg.id,
        subject: msg.subject,
        from: msg.from,
        snippet: msg.snippet,
      }));
    }
  } catch {
    /* local cache is sufficient */
  }

  const seen = new Set(local.emails.map((e) => e.id));
  const mergedEmails = [
    ...local.emails,
    ...liveEmails.filter((e) => e.id && !seen.has(e.id)),
  ].slice(0, 20);

  const contacts = Array.from(
    new Set(mergedEmails.map((e) => e.from).filter(Boolean))
  ).slice(0, 8);

  return NextResponse.json({
    emails: mergedEmails,
    events: local.events,
    contacts,
    latencyMs: Date.now() - start,
  });
}
