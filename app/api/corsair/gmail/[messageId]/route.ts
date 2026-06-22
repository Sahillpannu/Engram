import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { getOrHydrateFullEmail } from "@/lib/email-cache";
import { cacheGet, cacheSet, emailBodyKey, CACHE_TTL_BODY } from "@/lib/redis";

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ messageId: string }> }
) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(err) || "Unauthorized" },
      { status: 403 }
    );
  }

  try {
    const { messageId } = await params;
    if (!messageId) {
      return NextResponse.json({ error: "Missing messageId" }, { status: 400 });
    }

    const tenantId = getTenantIdFromPayload(payload.name, payload.email);

    // ── Redis cache check ──────────────────────────────────────────────────────
    const redisCacheKey = emailBodyKey(tenantId, messageId);
    const cachedJson = await cacheGet(redisCacheKey);
    if (cachedJson) {
      try {
        const cachedEmail = JSON.parse(cachedJson);
        return NextResponse.json({ success: true, email: cachedEmail, source: "redis_cache" });
      } catch {
        // JSON parse failed — fall through to DB
      }
    }
    // ─────────────────────────────────────────────────────────────────────────

    // Call the cache manager to check cache or fetch full payload and update Postgres cache
    const email = await getOrHydrateFullEmail(payload.id, tenantId, messageId);

    if (!email) {
      return NextResponse.json({ error: "Email not found" }, { status: 404 });
    }

    // ── Populate Redis cache for next request ──────────────────────────────────
    await cacheSet(redisCacheKey, JSON.stringify(email), CACHE_TTL_BODY);
    // ─────────────────────────────────────────────────────────────────────────

    return NextResponse.json({
      success: true,
      email,
    });
  } catch (error) {
    console.error("[Gmail Detail API] Failed to fetch message detail:", error);
    return NextResponse.json(
      { error: "Failed to fetch email details" },
      { status: 500 }
    );
  }
}
