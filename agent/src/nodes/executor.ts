import { AIMessage, ToolMessage } from "@langchain/core/messages";
import { AgentStateType, ToolCall } from "../state.js";

// ── Tool imports ──────────────────────────────────────────────────────────────

import { queryKnowledgeBase } from "../tools/memory.js";
import { searchEmails, draftEmail, sendEmail, getEmailDetails } from "../tools/gmail.js";
import { getCalendarEvents, createCalendarEvent, getAvailability, updateCalendarEvent, findFreeSlots } from "../tools/calendar.js";
import { searchSlack, postToSlack } from "../tools/slack.js";
import { searchWeb, saveResearchToNotion } from "../tools/research.js";
import { createIssue, listIssues } from "../tools/linear.js";
import { searchNotion, createNotionPage } from "../tools/notion.js";
import { searchMeetingTranscripts, scheduleRecordedMeeting, listUpcomingMeetings } from "../tools/meetings.js";
import {
  proposeCalendarEvent,
  proposeZoomMeeting,
  proposeReminder,
  createReminder,
} from "../tools/proposals.js";
import { resolveCalendarConflict } from "../tools/conflicts.js";

// ── Tool map (keyed by LangChain tool name) ───────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toolMap: Record<string, any> = {
  query_knowledge_base: queryKnowledgeBase,
  search_emails: searchEmails,
  get_email_details: getEmailDetails,
  draft_email: draftEmail,
  send_email: sendEmail,
  get_calendar_events: getCalendarEvents,
  create_calendar_event: createCalendarEvent,
  get_availability: getAvailability,
  update_calendar_event: updateCalendarEvent,
  find_free_slots: findFreeSlots,
  resolve_calendar_conflict: resolveCalendarConflict,
  get_events: getCalendarEvents, // alias
  create_event: createCalendarEvent, // alias
  search_slack: searchSlack,
  post_to_slack: postToSlack,
  search_web: searchWeb,
  save_research_to_notion: saveResearchToNotion,
  create_issue: createIssue,
  list_issues: listIssues,
  search_notion: searchNotion,
  create_notion_page: createNotionPage,
  search_meeting_transcripts: searchMeetingTranscripts,
  schedule_recorded_meeting: scheduleRecordedMeeting,
  list_upcoming_meetings: listUpcomingMeetings,
  propose_calendar_event: proposeCalendarEvent,
  propose_zoom_meeting: proposeZoomMeeting,
  propose_reminder: proposeReminder,
  create_reminder: createReminder,
};

// ── Executor node ─────────────────────────────────────────────────────────────

export async function executor(
  state: AgentStateType
): Promise<Partial<AgentStateType>> {
  // Get the last AI message which should contain tool_calls
  const lastAI = [...state.messages]
    .reverse()
    .find((m) => m instanceof AIMessage || m._getType() === "ai") as
    | AIMessage
    | undefined;

  if (!lastAI || !lastAI.tool_calls || lastAI.tool_calls.length === 0) {
    console.warn("[executor] No tool calls found in last AI message");
    return { messages: [], tool_calls_made: [] };
  }

  const toolCallDefs = lastAI.tool_calls;

  // Execute all tool calls in parallel
  const results = await Promise.all(
    toolCallDefs.map(async (tc) => {
      const toolFn = toolMap[tc.name];

      if (!toolFn) {
        return {
          message: new ToolMessage({
            content: `Error: Tool "${tc.name}" not found in tool registry.`,
            tool_call_id: tc.id ?? tc.name,
            name: tc.name,
          }),
          toolCallEntry: {
            tool_name: tc.name,
            params: tc.args as Record<string, unknown>,
            result: null,
            timestamp: new Date().toISOString(),
          } satisfies ToolCall,
        };
      }

      // Inject tenant_id so tools don't need it explicitly passed by the LLM
      const args = { ...tc.args, tenant_id: state.tenant_id };

      try {
        const result = await toolFn.invoke(args);
        return {
          message: new ToolMessage({
            content:
              typeof result === "string" ? result : JSON.stringify(result),
            tool_call_id: tc.id ?? tc.name,
            name: tc.name,
          }),
          toolCallEntry: {
            tool_name: tc.name,
            params: args,
            result,
            timestamp: new Date().toISOString(),
          } satisfies ToolCall,
        };
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error(`[executor] Tool "${tc.name}" threw:`, errMsg);
        return {
          message: new ToolMessage({
            content: `Error executing "${tc.name}": ${errMsg}`,
            tool_call_id: tc.id ?? tc.name,
            name: tc.name,
          }),
          toolCallEntry: {
            tool_name: tc.name,
            params: args,
            result: { error: errMsg },
            timestamp: new Date().toISOString(),
          } satisfies ToolCall,
        };
      }
    })
  );

  return {
    messages: results.map((r) => r.message),
    tool_calls_made: results.map((r) => r.toolCallEntry),
  };
}
