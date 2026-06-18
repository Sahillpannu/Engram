import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { AgentStateType, ContextChunk, ToolCall } from "../state.js";

// ── Tool imports ──────────────────────────────────────────────────────────────

import { queryKnowledgeBase } from "../tools/memory.js";
import { searchEmails, draftEmail, sendEmail, getEmailDetails } from "../tools/gmail.js";
import { getCalendarEvents, createCalendarEvent, getAvailability, updateCalendarEvent, findFreeSlots } from "../tools/calendar.js";
import { searchSlack, postToSlack } from "../tools/slack.js";
import { searchWeb, saveResearchToNotion } from "../tools/research.js";
import { createIssue, listIssues } from "../tools/linear.js";
import { searchNotion, createNotionPage } from "../tools/notion.js";
import { searchMeetingTranscripts, scheduleRecordedMeeting, listUpcomingMeetings } from "../tools/meetings.js";
import { proposeCalendarEvent,
  proposeZoomMeeting,
  proposeReminder,
} from "../tools/proposals.js";
import { resolveCalendarConflict } from "../tools/conflicts.js";

// ── LLM setup (direct provider, no proxy) ────────────────────────────────────

function createLLM(): ChatOpenAI {
  const openaiKey = process.env.OPENAI_API_KEY;
  const groqKey   = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (openaiKey) {
    const model = process.env.OPENAI_MODEL || "gpt-4.1";
    console.log("[AGENT] Using provider: OpenAI");
    console.log(`[AGENT] Model: ${model}`);
    return new ChatOpenAI({
      model: model,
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
  getCalendarEvents,
  createCalendarEvent,
  getAvailability,
  updateCalendarEvent,
  findFreeSlots,
  resolveCalendarConflict,
  searchSlack,
  postToSlack,
  searchWeb,
  saveResearchToNotion,
  createIssue,
  listIssues,
  searchNotion,
  createNotionPage,
  searchMeetingTranscripts,
  scheduleRecordedMeeting,
  proposeCalendarEvent,
  proposeZoomMeeting,
  proposeReminder,
];

const llmWithTools = llm.bindTools(allTools);

// Log registered tool names on startup so we can confirm in the terminal
console.log("[AGENT] Registered tools:", allTools.map((t) => t.name));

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
You have access to the user's Gmail emails, Google Calendar, Slack, Notion, GitHub/Linear issues, Zoom/Fireflies meeting transcripts, and a persistent knowledge base.

CRITICAL RULE: For calendar queries, call get_calendar_events FIRST before anything else. Do NOT call query_knowledge_base for calendar questions.

TOOL USAGE RULES — follow these strictly:
1. When the user asks about their calendar, schedule, meetings, or events — you MUST call get_calendar_events. Never say you cannot access calendar without trying the tool first.
2. When the user asks about emails or their inbox — you MUST call search_emails.
3. When the user asks to create/schedule a meeting or event — use propose_calendar_event to show a confirmation card. Only use create_calendar_event after the user has confirmed via the UI action card.
4. When the user asks about availability or free time — you MUST call get_availability.
5. Only call query_knowledge_base for questions about past conversations, saved research, or company knowledge — NOT for live calendar or email data.
6. When the user asks to search or query past meetings, standups, discussions, or transcripts — you MUST call search_meeting_transcripts.
7. When the user asks about upcoming meetings, what's on their schedule, or what meetings are coming up — you MUST call list_upcoming_meetings.
8. When the user asks to schedule a recorded meeting or create a Zoom call with recording — use propose_zoom_meeting to show a confirmation card. Only use schedule_recorded_meeting after the user has confirmed via the UI.
8. When the user asks to set a reminder — use propose_reminder to show a confirmation card. Do NOT create reminders directly.
9. When composing an email — use draft_email (NOT send_email). The UI shows Send/Edit buttons on the draft card. Do NOT ask the user to type "yes, send it" or similar confirmation text.

Calendar tools available:
- get_calendar_events: fetch upcoming events (use timeMin/timeMax for date range)
- create_calendar_event: create a new event (confirm details first)
- get_availability: check free/busy for a time range
- update_calendar_event: modify an existing event by ID
- find_free_slots: find open time slots of a given duration

Default timezone: Asia/Kolkata (IST). Current date: ${new Date().toISOString()}

Context from knowledge base (may be empty for live data queries):
${contextText}

Tools already used this turn:
${toolsUsedText}

Be direct and concise. Once you have the data, respond immediately without calling more tools. When you use draft_email, propose_calendar_event, propose_zoom_meeting, or propose_reminder, keep your text response brief — the UI action card shows the details and confirmation buttons.`;

  // ── Preprocess messages to force tool usage for calendar and meeting queries ──
  const calendarKeywords = ['calendar', 'schedule', 'meeting', 'event', 'appointment', 'week', 'today', 'tomorrow'];
  const excludeKeywords = ['recorded', 'record', 'transcript', 'discuss', 'action items', 'notes', 'summar', 'recall'];
  const isCalendarQuery =
    calendarKeywords.some(k => state.current_task.toLowerCase().includes(k)) &&
    !excludeKeywords.some(k => state.current_task.toLowerCase().includes(k));

  const meetingKeywords = ['meeting', 'transcript', 'action item', 'discussion', 'standup'];
  const excludeMeetingKeywords = ['schedule', 'create', 'book', 'record'];
  const isMeetingQuery =
    meetingKeywords.some(k => state.current_task.toLowerCase().includes(k)) &&
    !excludeMeetingKeywords.some(k => state.current_task.toLowerCase().includes(k));

  let processedMessages = [...state.messages];
  if (isCalendarQuery) {
    for (let i = processedMessages.length - 1; i >= 0; i--) {
      const msg = processedMessages[i];
      if (msg._getType() === "human" || msg.constructor.name === "HumanMessage") {
        const originalContent = msg.content;
        if (typeof originalContent === "string" && !originalContent.startsWith("[USE get_calendar_events TOOL NOW]")) {
          processedMessages[i] = new HumanMessage(
            `[USE get_calendar_events TOOL NOW] ${originalContent}`
          );
        }
        break;
      }
    }
  } else if (isMeetingQuery) {
    for (let i = processedMessages.length - 1; i >= 0; i--) {
      const msg = processedMessages[i];
      if (msg._getType() === "human" || msg.constructor.name === "HumanMessage") {
        const originalContent = msg.content;
        if (typeof originalContent === "string" && !originalContent.startsWith("[USE search_meeting_transcripts TOOL NOW]")) {
          processedMessages[i] = new HumanMessage(
            `[USE search_meeting_transcripts TOOL NOW] ${originalContent}`
          );
        }
        break;
      }
    }
  }

  // ── Invoke LLM ────────────────────────────────────────────────────────────
  const messages = [new SystemMessage(systemPrompt), ...processedMessages];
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
