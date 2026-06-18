import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchMemory } from "../rag/store.js";
import { ContextChunk } from "../lib/qdrant.js";

export const queryKnowledgeBase = tool(
  async ({ query, tenant_id, source, limit = 5, category, exclude_categories }): Promise<ContextChunk[]> => {
    if (!tenant_id) {
      throw new Error("tenant_id is required for query_knowledge_base")
    }
    const results = await searchMemory(
      query,
      tenant_id,
      source,
      limit,
      category,
      exclude_categories
    );

    return results.map((r) => ({
      content: r.content,
      source: r.source,
      type: r.type,
      date: r.date,
      people: r.people,
      score: 1.0,
    }));
  },
  {
    name: "query_knowledge_base",
    description:
      "Search Engram's persistent memory — past conversations, emails, calendar events, and documents. " +
      "Use this to search the company brain for context about meetings, emails, decisions, and documents. " +
      "You can filter by email category (e.g. 'promotions', 'social', 'updates', 'forums', 'primary', 'spam', 'trash') using the category argument, " +
      "or exclude specific categories (e.g. ['spam', 'trash']) to avoid unwanted emails.",
    schema: z.object({
      query: z.string().describe("Natural language search query"),
      tenant_id: z.string().describe("The tenant/user ID"),
      source: z
        .enum(["conversation", "email", "calendar", "zoom", "sheets", "notion", "meeting"])
        .optional()
        .describe("Optional memory source to filter by"),
      category: z.string().optional().describe("Optional email category to filter by (e.g. 'promotions', 'primary', 'spam')"),
      exclude_categories: z.array(z.string()).optional().describe("Optional email categories to exclude (e.g. ['spam', 'trash'])"),
      limit: z.number().optional().describe("Max results, default 5"),
    }),
  }
);
