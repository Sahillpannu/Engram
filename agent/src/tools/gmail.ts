import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Search emails ─────────────────────────────────────────────────────────────

export const searchEmails = tool(
  async ({ query, tenant_id, limit = 10 }) => {
    const qClean = query ? query.trim() : "";
    const qLower = qClean.toLowerCase();

    let params: Record<string, any> = { limit };

    // Rule 1: Latest email requests
    const latestKeywords = [
      "latest email",
      "newest email",
      "most recent email",
      "last email",
      "show my inbox"
    ];
    const isLatest = latestKeywords.some(kw => qLower.includes(kw));

    if (isLatest) {
      params = {
        limit: 1,
        orderBy: { internalDate: "desc" }
      };
    } else if (!qClean) {
      // Rule 2: Empty search
      params = {
        limit
      };
    } else {
      // Rule 3 & 4: Parsing operators and text search
      const operatorRegex = /\b(from|to|subject|has|label|is):("[^"]+"|[^\s]+)/gi;
      let match;
      const parsedOperators: Record<string, string> = {};

      while ((match = operatorRegex.exec(qClean)) !== null) {
        const key = match[1].toLowerCase();
        let val = match[2];
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1);
        }
        parsedOperators[key] = val;
      }

      const remainingText = qClean.replace(operatorRegex, "").replace(/\s+/g, " ").trim();

      const where: Record<string, any> = {};
      let hasConditions = false;

      // Supported operators
      if (parsedOperators.from) {
        where.from = { contains: parsedOperators.from };
        hasConditions = true;
      }
      if (parsedOperators.to) {
        where.to = { contains: parsedOperators.to };
        hasConditions = true;
      }
      if (parsedOperators.subject) {
        where.subject = { contains: parsedOperators.subject };
        hasConditions = true;
      }

      // Rule 4: Text search only / remaining text search
      if (remainingText) {
        const textFilter = {
          OR: [
            { subject: { contains: remainingText } },
            { snippet: { contains: remainingText } },
            { body: { contains: remainingText } }
          ]
        };

        if (hasConditions) {
          where.OR = textFilter.OR;
        } else {
          params.where = textFilter;
        }
      }

      if (hasConditions) {
        params.where = where;
      }
    }

    console.log(
      "[GMAIL QUERY]",
      JSON.stringify(params, null, 2)
    );

    const result = await corsairRun(tenant_id, "gmail.db.messages.search", params);

    console.log(
      "[GMAIL RESULT]",
      JSON.stringify(result, null, 2)
    );

    return result;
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
