import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Web search + scrape ───────────────────────────────────────────────────────

export const searchWeb = tool(
  async ({ query, tenant_id }) => {
    // Step 1: Search via Exa
    const searchResults = (await corsairRun(
      tenant_id,
      "exa.api.search",
      { query, num_results: 5 }
    )) as Array<{ url: string; title: string }>;

    const results: Array<{ url: string; title: string; content: string }> = [];

    // Step 2: Scrape each result URL via Firecrawl
    await Promise.all(
      (Array.isArray(searchResults) ? searchResults : []).map(async (item) => {
        try {
          const scraped = (await corsairRun(
            tenant_id,
            "firecrawl.api.scrape",
            { url: item.url }
          )) as { content?: string; markdown?: string };

          results.push({
            url: item.url,
            title: item.title,
            content:
              scraped?.content ?? scraped?.markdown ?? "(no content returned)",
          });
        } catch {
          // Don't fail the whole search if one page can't be scraped
          results.push({
            url: item.url,
            title: item.title,
            content: "(scrape failed)",
          });
        }
      })
    );

    return results;
  },
  {
    name: "search_web",
    description:
      "Search the web and read the full content of top results. " +
      "Use for competitor research, market analysis, or any external information.",
    schema: z.object({
      query: z.string().describe("Web search query"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Save research to Notion ───────────────────────────────────────────────────

export const saveResearchToNotion = tool(
  async ({ title, content, tags, tenant_id }) => {
    // Format content as simple Notion paragraph blocks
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
      properties: {
        Tags: {
          multi_select: tags.map((tag: string) => ({ name: tag })),
        },
      },
    });
  },
  {
    name: "save_research_to_notion",
    description:
      "Save a research brief or summary to Notion. " +
      "Use after completing research to store findings in the company brain.",
    schema: z.object({
      title: z.string().describe("Notion page title"),
      content: z.string().describe("Research content (supports markdown)"),
      tags: z
        .array(z.string())
        .describe("Tags for categorisation (e.g. ['competitor', 'research'])"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);
