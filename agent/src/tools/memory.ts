import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchMemory } from "../rag/store.js";
import { ContextChunk } from "../lib/qdrant.js";

export const queryKnowledgeBase = tool(
  async ({ query, tenant_id, source, limit = 5 }): Promise<ContextChunk[]> => {
    const results = await searchMemory(query, tenant_id || "hitesh", source, limit);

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
      "Use this to search the company brain for context about meetings, emails, decisions, and documents.",
    schema: z.object({
      query: z.string().describe("Natural language search query"),
      tenant_id: z.string().describe("The tenant/user ID"),
      source: z
        .enum(["conversation", "email", "calendar", "zoom", "sheets", "notion", "meeting"])
        .optional()
        .describe("Optional memory source to filter by"),
      limit: z.number().optional().describe("Max results, default 5"),
    }),
  }
);
