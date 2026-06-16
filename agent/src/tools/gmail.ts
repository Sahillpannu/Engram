import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Search emails ─────────────────────────────────────────────────────────────

export const searchEmails = tool(
  async ({ query, tenant_id, limit = 10 }) => {
    // Step 1: Get list of message IDs
    const listResult = await corsairRun(tenant_id, "gmail.api.messages.list", {
      userId: "me",
      maxResults: limit,
      q: query && query !== "latest email" ? query : undefined,
    }) as any;

    if (!listResult?.messages?.length) return [];

    // Step 2: Fetch full details for each message
    const messages = await Promise.all(
      listResult.messages.map((m: any) =>
        corsairRun(tenant_id, "gmail.api.messages.get", {
          userId: "me",
          id: m.id,
          format: "full"
        })
      )
    );

    return messages;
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
    // Construct RFC 2822 compliant email message
    const message = [
      `To: ${to.join(", ")}`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      body
    ].join('\r\n');
    
    // Base64url encode the message (Gmail API requirement)
    const encodedMessage = Buffer.from(message)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    return corsairRun(tenant_id, "gmail.api.drafts.create", {
      message: {
        raw: encodedMessage
      }
    });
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
  async ({ draft_id, tenant_id }) => {
    return corsairRun(tenant_id, "gmail.api.messages.send", { draft_id });
  },
  {
    name: "send_email",
    description: "Send an existing Gmail draft by its draft ID.",
    schema: z.object({
      draft_id: z.string().describe("The Gmail draft ID to send"),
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
