import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { qdrantClient } from "../lib/qdrant.js";
import { embedText } from "../lib/embedder.js";

export const queryKnowledgeBase = tool(
  async ({ query, tenant_id, limit = 5 }) => {
    const vector = await embedText(query);

    const results = await qdrantClient.search(
      process.env.QDRANT_COLLECTION!,
      {
        vector,
        limit,
        score_threshold: 0.65,
        filter: {
          must: [{ key: "tenant_id", match: { value: tenant_id } }],
        },
        with_payload: true,
      }
    );

    return results.map((r) => ({
      content: r.payload?.content,
      source: r.payload?.source,
      type: r.payload?.type,
      date: r.payload?.date,
      people: r.payload?.people,
      score: r.score,
    }));
  },
  {
    name: "query_knowledge_base",
    description:
      "Search the company brain for context about meetings, emails, decisions, and documents. " +
      "Always call this first before answering questions about company activity.",
    schema: z.object({
      query: z.string().describe("Natural language search query"),
      tenant_id: z.string().describe("The tenant/user ID"),
      limit: z.number().optional().describe("Max results, default 5"),
    }),
  }
);
