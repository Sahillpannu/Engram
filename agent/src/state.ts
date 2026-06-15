import { Annotation, MessagesAnnotation } from "@langchain/langgraph";
export type { ContextChunk } from "./lib/qdrant.js";
import type { ContextChunk } from "./lib/qdrant.js";

// ── Domain types ──────────────────────────────────────────────────────────────

export interface ToolCall {
  tool_name: string;
  params: Record<string, unknown>;
  result: unknown;
  timestamp: string;
}

// ContextChunk is defined in lib/qdrant.ts and re-exported above

// ── LangGraph state definition ────────────────────────────────────────────────

export const AgentState = Annotation.Root({
  // Built-in messages annotation handles message merging / deduplication
  ...MessagesAnnotation.spec,

  user_id: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  tenant_id: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  // Replace context chunks on every retrieval pass
  context_chunks: Annotation<ContextChunk[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),

  // Append new tool call records to the running history
  tool_calls_made: Annotation<ToolCall[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),

  current_task: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  is_complete: Annotation<boolean>({
    reducer: (_prev, next) => next,
    default: () => false,
  }),

  final_response: Annotation<string>({
    reducer: (_prev, next) => next,
    default: () => "",
  }),

  iteration_count: Annotation<number>({
    reducer: (_prev, next) => next,
    default: () => 0,
  }),
});

export type AgentStateType = typeof AgentState.State;
