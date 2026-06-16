import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { AgentStateType, ContextChunk, ToolCall } from "../state.js";

// ── Tool imports ──────────────────────────────────────────────────────────────

import { queryKnowledgeBase } from "../tools/memory.js";
import { searchEmails, draftEmail, sendEmail, getEmailDetails } from "../tools/gmail.js";
import { getEvents, createEvent, findFreeSlots } from "../tools/calendar.js";
import { searchSlack, postToSlack } from "../tools/slack.js";
import { searchWeb, saveResearchToNotion } from "../tools/research.js";
import { createIssue, listIssues } from "../tools/linear.js";
import { searchNotion, createNotionPage } from "../tools/notion.js";

// ── LLM setup (direct provider, no proxy) ────────────────────────────────────

function createLLM(): ChatOpenAI {
  const openaiKey = process.env.OPENAI_API_KEY;
  const groqKey   = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (openaiKey) {
    console.log("[AGENT] Using provider: OpenAI");
    console.log("[AGENT] Model: gpt-4.1-mini");
    return new ChatOpenAI({
      model: "gpt-4.1-mini",
      apiKey: openaiKey,
      temperature: 0.3,
      streaming: true,
    });
  }

  if (groqKey) {
    console.log("[AGENT] Using provider: Groq");
    console.log("[AGENT] Model: llama-3.3-70b-versatile");
    return new ChatOpenAI({
      model: "llama-3.3-70b-versatile",
      apiKey: groqKey,
      temperature: 0.3,
      streaming: true,
      configuration: {
        baseURL: "https://api.groq.com/openai/v1",
      },
    });
  }

  if (geminiKey) {
    console.log("[AGENT] Using provider: Gemini (via OpenAI-compat)");
    console.log("[AGENT] Model: gemini-2.0-flash");
    return new ChatOpenAI({
      model: "gemini-2.0-flash",
      apiKey: geminiKey,
      temperature: 0.3,
      streaming: true,
      configuration: {
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai",
      },
    });
  }

  throw new Error(
    "[AGENT] No LLM provider API key configured. " +
    "Set OPENAI_API_KEY, GROQ_API_KEY, or GEMINI_API_KEY in agent/.env"
  );
}

const llm = createLLM();

// ── Tool registry ─────────────────────────────────────────────────────────────

const allTools = [
  queryKnowledgeBase,
  searchEmails,
  getEmailDetails,
  draftEmail,
  sendEmail,
  getEvents,
  createEvent,
  findFreeSlots,
  searchSlack,
  postToSlack,
  searchWeb,
  saveResearchToNotion,
  createIssue,
  listIssues,
  searchNotion,
  createNotionPage,
];

const llmWithTools = llm.bindTools(allTools);

// ── Planner node ──────────────────────────────────────────────────────────────

export async function planner(
  state: AgentStateType
): Promise<Partial<AgentStateType>> {
  // ── Iteration guard ───────────────────────────────────────────────────────
  if (state.iteration_count >= 10) {
    const summary =
      state.tool_calls_made.length > 0
        ? state.tool_calls_made
            .map(
              (tc: ToolCall) =>
                `• ${tc.tool_name}: ${JSON.stringify(tc.result).slice(0, 120)}`
            )
            .join("\n")
        : "No tools used.";

    return {
      is_complete: true,
      final_response: `I've completed multiple steps on this task. Here's what I found:\n\n${summary}`,
    };
  }

  // ── Build system prompt ───────────────────────────────────────────────────
  const contextText =
    state.context_chunks.length > 0
      ? state.context_chunks
          .map(
            (c: ContextChunk, i: number) =>
              `${i + 1}. [${c.source} | ${c.date}] ${c.content}`
          )
          .join("\n")
      : "No context retrieved.";

  const toolsUsedText =
    state.tool_calls_made.length > 0
      ? state.tool_calls_made
          .map(
            (tc: ToolCall) =>
              `• ${tc.tool_name} → ${JSON.stringify(tc.result).slice(0, 200)}`
          )
          .join("\n")
      : "None yet.";

  const systemPrompt = `You are Engram, an AI company brain for ${state.tenant_id}.
You have access to the company's emails, meetings, documents, Slack, and project management tools.

Always query_knowledge_base first to check if you already have relevant context before searching external sources.

Context already retrieved from company knowledge base:
${contextText}

Tools you have already used this turn:
${toolsUsedText}

Be direct and concise in your final response.
When you have enough information to answer, respond directly without calling more tools.
Current date: ${new Date().toISOString()}`;

  // ── Invoke LLM ────────────────────────────────────────────────────────────
  const messages = [new SystemMessage(systemPrompt), ...state.messages];
  const response = await llmWithTools.invoke(messages);

  const toolCalls = response.tool_calls ?? [];

  if (toolCalls.length > 0) {
    return {
      messages: [response],
      is_complete: false,
      iteration_count: state.iteration_count + 1,
    };
  } else {
    return {
      messages: [response],
      is_complete: true,
      final_response:
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content),
      iteration_count: state.iteration_count + 1,
    };
  }
}
