import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Search emails ─────────────────────────────────────────────────────────────

export const searchEmails = tool(
  async ({ query, tenant_id, limit = 10 }) => {
    const result = await corsairRun(tenant_id, "gmail.db.messages.search", {
      where: query ? {
        OR: [
          { snippet: { contains: query } },
          { subject: { contains: query } },
          { body: { contains: query } }
        ]
      } : undefined,
      limit,
    });

    const anyResult = result as any;
    console.log(
      "[GMAIL RAW RESPONSE]",
      JSON.stringify(anyResult, null, 2)
    );
    console.log("Type:", typeof anyResult);
    console.log("Is Array:", Array.isArray(anyResult));
    console.log("Count:", anyResult?.length);
    if (anyResult && typeof anyResult === "object") {
      console.log("Keys:", Object.keys(anyResult));
      if ("data" in anyResult) {
        console.log("Data type:", typeof anyResult.data);
        console.log("Data is Array:", Array.isArray(anyResult.data));
        console.log("Data count:", anyResult.data?.length);
      }
    }

    return result;
  },
  {
    name: "search_emails",
    description:
      "Search Gmail inbox for emails matching a query. " +
      "Returns subject, from, date, snippet for each email.",
    schema: z.object({
      query: z.string().describe("Search query string"),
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
    return corsairRun(tenant_id, "gmail.api.drafts.create", {
      to,
      subject,
      body,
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
