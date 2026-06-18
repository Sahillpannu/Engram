import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

function parseGmailHeaders(headers: Array<{ name: string; value: string }> | undefined) {
  if (!headers?.length) return {};
  const map: Record<string, string> = {};
  for (const h of headers) {
    map[h.name.toLowerCase()] = h.value;
  }
  return {
    subject: map.subject,
    from: map.from,
    to: map.to,
  };
}

function enrichFromPayload(item: any) {
  const d = item.data || {};
  const headers = parseGmailHeaders(d.payload?.headers);
  if (!headers.subject && !headers.from) return item;
  item.data = {
    ...d,
    subject: d.subject || headers.subject,
    from: d.from || headers.from,
    to: d.to || headers.to,
  };
  return item;
}

// ── Shared helper ─────────────────────────────────────────────────────────────

/**
 * Encode a plain-text email into a base64url-encoded RFC 2822 string.
 * Required by both gmail.api.drafts.create and gmail.api.messages.send.
 */
function encodeEmail(to: string, subject: string, body: string): string {
  const message = [
    `To: ${to}`,
    `Subject: ${subject}`,
    `Content-Type: text/plain; charset=utf-8`,
    ``,
    body
  ].join('\r\n');
  return Buffer.from(message)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// ── Search emails ─────────────────────────────────────────────────────────────

export const searchEmails = tool(
  async ({ query, tenant_id, limit = 10 }) => {
    // Use the Corsair DB query format (not the raw Gmail API list endpoint)
    const searchParams: any = query && query !== "latest email"
      ? {
          data: { snippet: { contains: query } },
          limit,
          orderBy: { createdAt: "desc" }
        }
      : {
          data: { internalDate: { gt: "0" } },
          limit,
          orderBy: { createdAt: "desc" }
        };

    const result = await corsairRun(
      tenant_id,
      "gmail.db.messages.search",
      searchParams
    ) as any;

    if (!result || !Array.isArray(result)) return [];

    // Hydrate any emails that are missing subject/from fields
    const hydrated = await Promise.all(
      result.map(async (item: any) => {
        enrichFromPayload(item);
        const d = item.data || {};
        const messageId = d.id || item.entity_id;

        if (messageId && (!d.subject || !d.from)) {
          try {
            const detail = await corsairRun(tenant_id, "gmail.api.messages.get", {
              userId: "me",
              id: messageId,
              format: "full"
            }) as any;

            if (detail) {
              const headers: any[] = detail.payload?.headers || [];
              const getHeader = (name: string) =>
                headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || "";

              item.data = {
                ...d,
                id: messageId,
                subject: getHeader("subject") || "(No Subject)",
                from: getHeader("from") || "Unknown Sender",
                to: getHeader("to") || "",
                snippet: detail.snippet || d.snippet || "",
              };
            }
          } catch {
            // Hydration failed — return partial data
          }
        }
        return item;
      })
    );

    return hydrated.map((item: any) => {
      const d = item.data || {};
      return {
        id: d.id || item.entity_id || item.id,
        subject: d.subject || "(No Subject)",
        from: d.from || "Unknown Sender",
        to: d.to || "",
        snippet: d.snippet || d.body || "",
        date: d.createdAt || item.created_at || new Date().toISOString(),
      };
    });
  },
  {
    name: "search_emails",
    description:
      "Search Gmail inbox for emails. " +
      "For general requests like 'latest email', 'newest email', 'recent emails', or 'show my inbox', set query to 'latest email'. " +
      "Do not use Gmail operators (like from:me, label:inbox) unless specifically searching for sent/labeled emails.",
    schema: z.object({
      query: z.string().describe("Search query string or keywords (e.g., 'invoice', 'latest email')"),
      tenant_id: z.string().describe("The tenant/user ID"),
      limit: z
        .number()
        .optional()
        .default(10)
        .describe("Maximum number of results to return"),
    }),
  }
);

// ── Draft email ───────────────────────────────────────────────────────────────

export const draftEmail = tool(
  async ({ to, subject, body, tenant_id }) => {
    const raw = encodeEmail(to.join(", "), subject, body);

    const result = await corsairRun(tenant_id, "gmail.api.drafts.create", {
      draft: {
        message: {
          raw
        }
      }
    }) as Record<string, unknown>;

    return {
      type: "email_draft" as const,
      draftId: String(result?.id ?? result?.draftId ?? ""),
      to: to.join(", "),
      subject,
      body,
    };
  },
  {
    name: "draft_email",
    description:
      "Create a Gmail draft. Use this before sending — " +
      "always draft first so the user can review.",
    schema: z.object({
      to: z.array(z.string()).describe("List of recipient email addresses"),
      subject: z.string().describe("Email subject line"),
      body: z.string().describe("Email body text"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Send email ────────────────────────────────────────────────────────────────

export const sendEmail = tool(
  async ({ to, subject, body, tenant_id }) => {
    const raw = encodeEmail(to.join(", "), subject, body);

    return corsairRun(tenant_id, "gmail.api.messages.send", { raw });
  },
  {
    name: "send_email",
    description:
      "Send an email directly via Gmail. Prefer draft_email first for review. " +
      "Only use send_email when the user explicitly confirms they want to send immediately.",
    schema: z.object({
      to: z.array(z.string()).describe("List of recipient email addresses"),
      subject: z.string().describe("Email subject line"),
      body: z.string().describe("Email body text"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Get email details ─────────────────────────────────────────────────────────

export const getEmailDetails = tool(
  async ({ message_id, tenant_id }) => {
    console.log(`[EMAIL DETAILS] Fetching message id=${message_id}`);

    const result = await corsairRun(tenant_id, "gmail.api.messages.get", {
      userId: "me",
      id: message_id,
      format: "full",
    });

    console.log("[EMAIL DETAILS]", JSON.stringify(result, null, 2));

    return result;
  },
  {
    name: "get_email_details",
    description:
      "Fetch the full details of a single Gmail message — subject, body, sender, recipients, and date. " +
      "Use this after search_emails returns a message ID (data.id) to get the actual email content. " +
      "Always call this when the user asks to 'read', 'open', or see the full content of an email.",
    schema: z.object({
      message_id: z
        .string()
        .describe("The Gmail message ID obtained from search_emails (data.id field)"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);
