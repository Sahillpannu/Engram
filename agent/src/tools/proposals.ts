import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";
import type {
  CalendarEventAction,
  ReminderAction,
  ZoomMeetingAction,
} from "../lib/actions.js";

// ── Propose calendar event (no side effects) ────────────────────────────────

export const proposeCalendarEvent = tool(
  async ({ summary, description, startTime, endTime, attendees, location }) => {
    const action: CalendarEventAction = {
      type: "calendar_event",
      summary,
      startTime,
      endTime,
      attendees: attendees ?? [],
      location,
    };
    if (description) {
      // description is used at execute time via payload extension
      return { ...action, description };
    }
    return action;
  },
  {
    name: "propose_calendar_event",
    description:
      "Propose a calendar event for user review. Does NOT create the event yet — " +
      "the user will confirm via an action card in the UI. " +
      "Use this instead of create_calendar_event unless the user has already confirmed.",
    schema: z.object({
      summary: z.string().describe("Event title"),
      description: z.string().optional().describe("Event description"),
      startTime: z.string().describe("Start time ISO string"),
      endTime: z.string().describe("End time ISO string"),
      attendees: z
        .array(z.string())
        .optional()
        .describe("List of attendee email addresses"),
      location: z.string().optional().describe("Event location"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Propose Zoom meeting (no side effects) ──────────────────────────────────

export const proposeZoomMeeting = tool(
  async ({ topic, start_time, duration, agenda }) => {
    const action: ZoomMeetingAction = {
      type: "zoom_meeting",
      topic,
      startTime: start_time,
      duration,
      agenda,
    };
    return action;
  },
  {
    name: "propose_zoom_meeting",
    description:
      "Propose a recorded Zoom meeting for user review. Does NOT schedule yet — " +
      "the user will confirm via an action card. " +
      "Use instead of schedule_recorded_meeting unless the user has already confirmed.",
    schema: z.object({
      topic: z.string().describe("Meeting title/topic"),
      start_time: z.string().describe("Meeting start time in ISO 8601 format"),
      duration: z.number().describe("Duration in minutes"),
      agenda: z.string().optional().describe("Meeting agenda or description"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Propose reminder (no side effects) ──────────────────────────────────────

export const proposeReminder = tool(
  async ({ text, remindAt }) => {
    const action: ReminderAction = {
      type: "reminder",
      text,
      remindAt,
    };
    return action;
  },
  {
    name: "propose_reminder",
    description:
      "Propose a reminder for user review. Does NOT create it yet — " +
      "the user will confirm via an action card in the UI.",
    schema: z.object({
      text: z.string().describe("What to remind the user about"),
      remindAt: z.string().describe("When to remind (ISO 8601 datetime)"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Create reminder (executed on button click) ────────────────────────────

export const createReminder = tool(
  async ({ text, remindAt, tenant_id }) => {
    const start = new Date(remindAt);
    const end = new Date(start.getTime() + 30 * 60 * 1000);

    const result = await corsairRun(tenant_id, "googlecalendar.api.events.create", {
      calendarId: "primary",
      event: {
        summary: `Reminder: ${text}`,
        description: text,
        start: { dateTime: start.toISOString(), timeZone: "Asia/Kolkata" },
        end: { dateTime: end.toISOString(), timeZone: "Asia/Kolkata" },
        reminders: {
          useDefault: false,
          overrides: [{ method: "popup", minutes: 0 }],
        },
      },
    });

    return result;
  },
  {
    name: "create_reminder",
    description: "Create a calendar reminder event. Only called after user confirms.",
    schema: z.object({
      text: z.string().describe("Reminder text"),
      remindAt: z.string().describe("When to remind (ISO 8601)"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);
