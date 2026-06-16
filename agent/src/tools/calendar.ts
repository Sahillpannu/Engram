import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";

// ── Get events ────────────────────────────────────────────────────────────────

export const getEvents = tool(
  async ({ date_from, date_to, tenant_id }) => {
    return corsairRun(tenant_id, "googlecalendar.api.events.getMany", {
      timeMin: date_from,
      timeMax: date_to,
      singleEvents: true,
    });
  },
  {
    name: "get_events",
    description:
      "Get calendar events between two dates. " +
      "Returns title, start, end, attendees for each event.",
    schema: z.object({
      date_from: z.string().describe("Start date in ISO 8601 format"),
      date_to: z.string().describe("End date in ISO 8601 format"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Create event ──────────────────────────────────────────────────────────────

export const createEvent = tool(
  async ({ title, start, end, attendees, description, tenant_id }) => {
    return corsairRun(tenant_id, "googlecalendar.api.events.create", {
      title,
      start,
      end,
      attendees,
      description,
    });
  },
  {
    name: "create_event",
    description:
      "Create a new calendar event and send invites to attendees.",
    schema: z.object({
      title: z.string().describe("Event title"),
      start: z.string().describe("Start datetime in ISO 8601 format"),
      end: z.string().describe("End datetime in ISO 8601 format"),
      attendees: z
        .array(z.string())
        .describe("List of attendee email addresses"),
      description: z.string().optional().describe("Event description"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Find free slots ───────────────────────────────────────────────────────────

export const findFreeSlots = tool(
  async ({ duration_minutes, within_days = 7, tenant_id }) => {
    // Fetch existing events for the next `within_days` days
    const now = new Date();
    const until = new Date(now.getTime() + within_days * 24 * 60 * 60 * 1000);

    const eventsRaw = await corsairRun(
      tenant_id,
      "googlecalendar.api.events.getMany",
      {
        timeMin: now.toISOString(),
        timeMax: until.toISOString(),
        singleEvents: true,
      }
    );

    // Normalise to array of { start, end } Date pairs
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

    // Sliding window: find gaps between consecutive events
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

    // If we haven't found 3 slots yet, keep looking after the last event
    while (slots.length < 3 && cursor < until) {
      slots.push({
        start: cursor.toISOString(),
        end: new Date(cursor.getTime() + durationMs).toISOString(),
      });
      cursor = new Date(cursor.getTime() + 60 * 60 * 1000); // advance 1 h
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

// ── Helpers ───────────────────────────────────────────────────────────────────

function roundUpToNextHalfHour(date: Date): Date {
  const ms = date.getTime();
  const thirtyMin = 30 * 60 * 1000;
  return new Date(Math.ceil(ms / thirtyMin) * thirtyMin);
}
