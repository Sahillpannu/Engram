import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair";
import { decodeEmailBody } from "@/lib/email";

function parseHeader(headers: Array<{ name?: string; value?: string }> | undefined, key: string): string {
  if (!Array.isArray(headers)) return "";
  const hit = headers.find((h) => h?.name?.toLowerCase() === key.toLowerCase());
  return hit?.value || "";
}

function encodeEmail(to: string, subject: string, body: string): string {
  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    body,
  ].join("\r\n");
  return Buffer.from(message).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

type DraftAction = "create" | "update" | "send" | "delete";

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

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const t = corsairInstance.tenant(tenantId);
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "20", 10);

  try {
    const listResult = await t.run("gmail.api.drafts.list", {
      userId: "me",
      maxResults: Math.max(limit, 10),
    });
    if (!listResult.success) {
      return NextResponse.json({ success: true, drafts: [], count: 0 });
    }

    const listData = listResult.data;
    const drafts = Array.isArray(listData)
      ? listData
      : listData && typeof listData === "object" && Array.isArray((listData as { drafts?: unknown[] }).drafts)
        ? (listData as { drafts: unknown[] }).drafts
        : [];

    const draftIds = drafts
      .map((d) =>
        d && typeof d === "object" && "id" in d && typeof (d as { id?: unknown }).id === "string"
          ? (d as { id: string }).id
          : null
      )
      .filter((id): id is string => Boolean(id))
      .slice(0, limit);

    const detailResults = await Promise.all(
      draftIds.map(async (draftId) => {
        const detail = await t.run("gmail.api.drafts.get", {
          userId: "me",
          id: draftId,
          format: "full",
        });
        return { draftId, detail };
      })
    );

    const formatted = detailResults
      .map(({ draftId, detail }) => {
        if (!detail.success || !detail.data || typeof detail.data !== "object") return null;
        const data = detail.data as Record<string, unknown>;
        const message = (data.message as Record<string, unknown> | undefined) || {};
        const payloadNode = message.payload as { headers?: Array<{ name?: string; value?: string }> } | undefined;
        const labelIds = Array.isArray(message.labelIds)
          ? message.labelIds.filter((x): x is string => typeof x === "string")
          : ["DRAFT"];
        const body = decodeEmailBody(
          message as Parameters<typeof decodeEmailBody>[0]
        );

        return {
          id: (typeof message.id === "string" ? message.id : `draft-${draftId}`),
          draftId,
          subject: parseHeader(payloadNode?.headers, "Subject") || "No Subject",
          from: parseHeader(payloadNode?.headers, "From") || payload.email || "Me",
          to: parseHeader(payloadNode?.headers, "To") || "",
          snippet: typeof message.snippet === "string" ? message.snippet : "",
          body: body.content || (typeof message.snippet === "string" ? message.snippet : ""),
          date:
            typeof message.internalDate === "string"
              ? new Date(Number(message.internalDate)).toISOString()
              : new Date().toISOString(),
          labelIds: Array.from(new Set([...labelIds, "DRAFT"])),
          threadId: typeof message.threadId === "string" ? message.threadId : (typeof message.id === "string" ? message.id : draftId),
          triagePriority: "draft",
          category: "drafts",
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);

    return NextResponse.json({ success: true, drafts: formatted, count: formatted.length });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch drafts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unauthorized" },
      { status: 403 }
    );
  }

  const tenantId = getTenantIdFromPayload(payload.name, payload.email);
  const t = corsairInstance.tenant(tenantId);
  const body = (await req.json()) as {
    action?: DraftAction;
    draftId?: string;
    to?: string;
    subject?: string;
    body?: string;
  };

  const action = body.action;
  if (!action) {
    return NextResponse.json({ error: "Missing action" }, { status: 400 });
  }

  try {
    if (action === "create") {
      const raw = encodeEmail(body.to || "", body.subject || "", body.body || "");
      const created = await t.run("gmail.api.drafts.create", {
        userId: "me",
        draft: { message: { raw } },
      });
      if (!created.success) {
        return NextResponse.json(
          { error: "Gmail not connected", connectUrl: created.signInLink, success: false },
          { status: 401 }
        );
      }
      return NextResponse.json({ success: true, draft: created.data });
    }

    if (!body.draftId) {
      return NextResponse.json({ error: "Missing draftId" }, { status: 400 });
    }

    if (action === "update") {
      const raw = encodeEmail(body.to || "", body.subject || "", body.body || "");
      const updated = await t.run("gmail.api.drafts.update", {
        userId: "me",
        id: body.draftId,
        draft: { id: body.draftId, message: { raw } },
      });
      if (!updated.success) {
        return NextResponse.json(
          { error: "Gmail not connected", connectUrl: updated.signInLink, success: false },
          { status: 401 }
        );
      }
      return NextResponse.json({ success: true, draft: updated.data });
    }

    if (action === "send") {
      const sent = await t.run("gmail.api.drafts.send", {
        userId: "me",
        resource: { id: body.draftId },
      });
      if (!sent.success) {
        return NextResponse.json(
          { error: "Gmail not connected", connectUrl: sent.signInLink, success: false },
          { status: 401 }
        );
      }
      return NextResponse.json({ success: true, result: sent.data });
    }

    if (action === "delete") {
      await t.run("gmail.api.drafts.delete", {
        userId: "me",
        id: body.draftId,
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Draft action failed" },
      { status: 500 }
    );
  }
}
