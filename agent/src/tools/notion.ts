import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Search Notion ─────────────────────────────────────────────────────────────

export const searchNotion = tool(
  async ({ query, tenant_id }) => {
    return corsairRun(tenant_id, "notion.db.pages.search", { query });
  },
  {
    name: "search_notion",
    description:
      "Search Notion pages and documents. " +
      "Use to find existing documentation or previous research.",
    schema: z.object({
      query: z.string().describe("Search query string"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Create Notion page ────────────────────────────────────────────────────────

export const createNotionPage = tool(
  async ({ title, content, parent_id, tenant_id }) => {
    // Build basic paragraph blocks from plain text
    const blocks = content
      .split("\n\n")
      .filter(Boolean)
      .map((para: string) => ({
        object: "block",
        type: "paragraph",
        paragraph: {
          rich_text: [{ type: "text", text: { content: para } }],
        },
      }));

    return corsairRun(tenant_id, "notion.api.pages.create", {
      title,
      children: blocks,
      ...(parent_id ? { parent_id } : {}),
    });
  },
  {
    name: "create_notion_page",
    description: "Create a new Notion page with content.",
    schema: z.object({
      title: z.string().describe("Page title"),
      content: z
        .string()
        .describe("Page content. Separate paragraphs with blank lines."),
      parent_id: z
        .string()
        .optional()
        .describe("Optional parent page ID to nest this page under"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);
