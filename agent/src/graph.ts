import { StateGraph, START, END } from "@langchain/langgraph";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
  BaseMessage,
} from "@langchain/core/messages";
import { AgentState, AgentStateType } from "./state.js";
import { retriever } from "./nodes/retriever.js";
import { planner } from "./nodes/planner.js";
import { executor } from "./nodes/executor.js";
import { responder } from "./nodes/responder.js";

// ── Graph definition ──────────────────────────────────────────────────────────
//
// IMPORTANT: LangGraph.js uses a builder pattern where each .addNode() call
// returns a NEW typed object with that node name added to the type union.
// Calling addNode() as a statement discards the return value, so TypeScript
// never learns about your nodes and only accepts "__start__" / "__end__".
// Chain all builder calls so the types accumulate correctly.

export const engramGraph = new StateGraph(AgentState)
  .addNode("retriever", retriever)
  .addNode("planner", planner)
  .addNode("executor", executor)
  .addNode("responder", responder)
  .addEdge(START, "retriever")
  .addEdge("retriever", "planner")
  .addConditionalEdges("planner", (state: AgentStateType) =>
    state.is_complete ? "responder" : "executor"
  )
  .addEdge("executor", "planner")
  .addEdge("responder", END)
  .compile();

// ── runAgent helper ───────────────────────────────────────────────────────────

interface RunAgentInput {
  message: string;
  user_id: string;
  tenant_id: string;
  history: Array<{ role: string; content: string }>;
}

/**
 * Convert a history array and new message to LangChain messages,
 * then stream events from the compiled graph.
 */
export async function* runAgent(
  input: RunAgentInput
): AsyncGenerator<Record<string, unknown>> {
  const { message, user_id, tenant_id, history } = input;

  // Convert chat history to LangChain message objects
  const historyMessages: BaseMessage[] = history
    .map(({ role, content }) => {
      switch (role) {
        case "user":
        case "human":
          return new HumanMessage(content);
        case "assistant":
        case "ai":
          return new AIMessage(content);
        case "system":
          return new SystemMessage(content);
        default:
          return new HumanMessage(content);
      }
    })
    .filter(Boolean);

  // Append the new user message
  const messages: BaseMessage[] = [
    ...historyMessages,
    new HumanMessage(message),
  ];

  const initialState = {
    messages,
    user_id,
    tenant_id,
    context_chunks: [],
    tool_calls_made: [],
    current_task: message,
    is_complete: false,
    final_response: "",
    iteration_count: 0,
  };

  const stream = engramGraph.streamEvents(initialState, { version: "v2" });

  for await (const event of stream) {
    yield event as Record<string, unknown>;
  }
}
