import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { qdrantClient, ContextChunk } from "../lib/qdrant.js";
import { embedText } from "../lib/embedder.js";

export const queryKnowledgeBase = tool(
  async ({ query, tenant_id, limit = 5 }): Promise<ContextChunk[]> => {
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

    return results.map((point) => ({
      content: String(point.payload?.content ?? ""),
      source: String(point.payload?.source ?? ""),
      type:   String(point.payload?.type   ?? ""),
      date:   String(point.payload?.date   ?? ""),
      people: Array.isArray(point.payload?.people)
        ? (point.payload.people as unknown[]).map(String)
        : [],
      score: point.score ?? 0,
    }));
  },
  {
    name: "query_knowledge_base",
    description:
      "Search the company brain for context about meetings, emails, decisions, and documents. " +
      "Always call this first before answering questions about company activity.",
    schema: z.object({
      query:     z.string().describe("Natural language search query"),
      tenant_id: z.string().describe("The tenant/user ID"),
      limit:     z.number().optional().describe("Max results, default 5"),
    }),
  }
);
