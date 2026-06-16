import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Get calendar events ───────────────────────────────────────────────────────

export const getCalendarEvents = tool(
  async ({ timeMin, timeMax, maxResults = 10, tenant_id }) => {
    const now = new Date();
    const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const result = await corsairRun(tenant_id, "googlecalendar.api.events.getMany", {
      calendarId: "primary",
      timeMin: timeMin || now.toISOString(),
      timeMax: timeMax || weekLater.toISOString(),
      maxResults,
      singleEvents: true,
      orderBy: "startTime",
    });

    console.log("[CALENDAR EVENTS]", JSON.stringify(result, null, 2));
    return result;
  },
  {
    name: "get_calendar_events",
    description:
      "Get upcoming Google Calendar events. Can filter by date range. " +
      "Use this when the user asks about their schedule, meetings, or events.",
    schema: z.object({
      timeMin: z
        .string()
        .optional()
        .describe("Start time ISO string (default: now)"),
      timeMax: z
        .string()
        .optional()
        .describe("End time ISO string (default: 7 days from now)"),
      maxResults: z
        .number()
        .optional()
        .default(10)
        .describe("Max events to return (default: 10)"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Create calendar event ─────────────────────────────────────────────────────

export const createCalendarEvent = tool(
  async ({ summary, description, startTime, endTime, attendees, location, tenant_id }) => {
    const result = await corsairRun(tenant_id, "googlecalendar.api.events.create", {
      calendarId: "primary",
      event: {
        summary,
        description,
        location,
        start: { dateTime: startTime, timeZone: "Asia/Kolkata" },
        end: { dateTime: endTime, timeZone: "Asia/Kolkata" },
        attendees: attendees?.map((email: string) => ({ email })) || [],
      },
    });

    console.log("[CALENDAR CREATE]", JSON.stringify(result, null, 2));
    return result;
  },
  {
    name: "create_calendar_event",
    description:
      "Create a new Google Calendar event and send invites to attendees. " +
      "Always confirm the date, time, and attendees with the user before creating. " +
      "Default timezone is Asia/Kolkata (IST).",
    schema: z.object({
      summary: z.string().describe("Event title"),
      description: z.string().optional().describe("Event description"),
      startTime: z.string().describe("Start time ISO string (e.g. 2025-06-17T15:00:00+05:30)"),
      endTime: z.string().describe("End time ISO string (e.g. 2025-06-17T16:00:00+05:30)"),
      attendees: z
        .array(z.string())
        .optional()
        .describe("List of attendee email addresses"),
      location: z.string().optional().describe("Event location"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Get availability ──────────────────────────────────────────────────────────

export const getAvailability = tool(
  async ({ timeMin, timeMax, tenant_id }) => {
    const result = await corsairRun(tenant_id, "googlecalendar.api.calendar.getAvailability", {
      timeMin,
      timeMax,
      items: [{ id: "primary" }],
    });

    console.log("[AVAILABILITY]", JSON.stringify(result, null, 2));
    return result;
  },
  {
    name: "get_availability",
    description:
      "Check free/busy availability for a time range. " +
      "Use this when the user asks if they are free or available during a specific period.",
    schema: z.object({
      timeMin: z.string().describe("Start time ISO string"),
      timeMax: z.string().describe("End time ISO string"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Update calendar event ─────────────────────────────────────────────────────

export const updateCalendarEvent = tool(
  async ({ eventId, summary, startTime, endTime, description, tenant_id }) => {
    const result = await corsairRun(tenant_id, "googlecalendar.api.events.update", {
      calendarId: "primary",
      id: eventId,
      event: {
        ...(summary && { summary }),
        ...(description && { description }),
        ...(startTime && { start: { dateTime: startTime, timeZone: "Asia/Kolkata" } }),
        ...(endTime && { end: { dateTime: endTime, timeZone: "Asia/Kolkata" } }),
      },
    });

    console.log("[CALENDAR UPDATE]", JSON.stringify(result, null, 2));
    return result;
  },
  {
    name: "update_calendar_event",
    description:
      "Update an existing Google Calendar event. " +
      "Requires the event ID, which can be obtained from get_calendar_events.",
    schema: z.object({
      eventId: z.string().describe("The event ID to update (from get_calendar_events)"),
      summary: z.string().optional().describe("New event title"),
      startTime: z.string().optional().describe("New start time ISO string"),
      endTime: z.string().optional().describe("New end time ISO string"),
      description: z.string().optional().describe("New description"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Find free slots (keep for backward compat with existing tool calls) ───────

export const findFreeSlots = tool(
  async ({ duration_minutes, within_days = 7, tenant_id }) => {
    const now = new Date();
    const until = new Date(now.getTime() + within_days * 24 * 60 * 60 * 1000);

    const eventsRaw = await corsairRun(
      tenant_id,
      "googlecalendar.api.events.getMany",
      {
        calendarId: "primary",
        timeMin: now.toISOString(),
        timeMax: until.toISOString(),
        singleEvents: true,
        orderBy: "startTime",
      }
    );

    const events = (
      Array.isArray(eventsRaw)
        ? (eventsRaw as Array<{ start: string; end: string }>)
        : []
    )
      .map((e) => ({
        start: new Date(e.start),
        end: new Date(e.end),
      }))
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    const durationMs = duration_minutes * 60 * 1000;
    const slots: Array<{ start: string; end: string }> = [];

    let cursor = roundUpToNextHalfHour(now);

    for (const event of events) {
      if (event.start.getTime() - cursor.getTime() >= durationMs) {
        slots.push({
          start: cursor.toISOString(),
          end: new Date(cursor.getTime() + durationMs).toISOString(),
        });
        if (slots.length >= 3) break;
      }
      if (event.end > cursor) cursor = event.end;
    }

    while (slots.length < 3 && cursor < until) {
      slots.push({
        start: cursor.toISOString(),
        end: new Date(cursor.getTime() + durationMs).toISOString(),
      });
      cursor = new Date(cursor.getTime() + 60 * 60 * 1000);
    }

    return slots.slice(0, 3);
  },
  {
    name: "find_free_slots",
    description:
      "Find available time slots in the calendar for a meeting of a given duration.",
    schema: z.object({
      duration_minutes: z.number().describe("Desired meeting length in minutes"),
      within_days: z
        .number()
        .optional()
        .default(7)
        .describe("How many days ahead to search"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Backward-compat alias (planner.ts imports getEvents) ─────────────────────
export const getEvents = getCalendarEvents;

// ── Backward-compat alias (planner.ts imports createEvent) ───────────────────
export const createEvent = createCalendarEvent;

// ── Helpers ───────────────────────────────────────────────────────────────────

function roundUpToNextHalfHour(date: Date): Date {
  const ms = date.getTime();
  const thirtyMin = 30 * 60 * 1000;
  return new Date(Math.ceil(ms / thirtyMin) * thirtyMin);
}
