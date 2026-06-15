import { HumanMessage } from "@langchain/core/messages";
import { AgentStateType } from "../state.js";
import { ContextChunk } from "../lib/qdrant.js";
import { queryKnowledgeBase } from "../tools/memory.js";

/**
 * Retriever node — pulls relevant context from the Qdrant knowledge base
 * before the planner runs. A failed retrieval is non-fatal: the agent
 * continues with an empty context_chunks array.
 */
export async function retriever(
  state: AgentStateType
): Promise<Partial<AgentStateType>> {
  // Get the last human message to use as the retrieval query
  const lastHuman = [...state.messages]
    .reverse()
    .find((m) => m instanceof HumanMessage || m._getType() === "human");

  if (!lastHuman) {
    return { context_chunks: [] };
  }

  const query =
    typeof lastHuman.content === "string"
      ? lastHuman.content
      : JSON.stringify(lastHuman.content);

  try {
    const results = await queryKnowledgeBase.invoke({
      query,
      tenant_id: state.tenant_id,
      limit: 5,
    });

    const chunks = Array.isArray(results)
      ? (results as ContextChunk[])
      : [];

    return { context_chunks: chunks };
  } catch (err) {
    console.error(
      "[retriever] Qdrant search failed — continuing without context:",
      err
    );

    return { context_chunks: [] };
  }
}
