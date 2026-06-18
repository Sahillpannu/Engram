import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { corsairRun } from "../lib/corsair.js";
import { findFreeSlots } from "./calendar.js";

/**
 * Detect calendar conflicts and suggest alternative slots + reschedule email draft.
 */
export const resolveCalendarConflict = tool(
  async ({ startTime, endTime, attendeeEmail, tenant_id }) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMinutes = Math.max(30, Math.round((end.getTime() - start.getTime()) / 60000));

    const eventsRaw = await corsairRun(tenant_id, "googlecalendar.api.events.getMany", {
      calendarId: "primary",
      timeMin: start.toISOString(),
      timeMax: end.toISOString(),
      singleEvents: true,
    });

    const events = Array.isArray(eventsRaw) ? eventsRaw : [];
    const conflicts = events.filter((e: { id?: string; summary?: string }) => e.summary);

    if (conflicts.length === 0) {
      return { hasConflict: false, message: "No conflicts detected for this time slot." };
    }

    const slots = await findFreeSlots.invoke({
      duration_minutes: durationMinutes,
      within_days: 7,
      tenant_id,
    });

    const conflictTitles = conflicts
      .map((c: { summary?: string }) => c.summary)
      .filter(Boolean)
      .join(", ");

    const slotLines = (Array.isArray(slots) ? slots : [])
      .slice(0, 3)
      .map((s: { start: string; end: string }, i: number) => {
        const d = new Date(s.start);
        return `${i + 1}. ${d.toLocaleString("en-IN", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`;
      })
      .join("\n");

    const rescheduleDraft = {
      to: attendeeEmail || "",
      subject: "Quick reschedule — conflict on my calendar",
      body: `Hi,\n\nI have a scheduling conflict (${conflictTitles}) at the proposed time. Would any of these alternatives work for you?\n\n${slotLines}\n\nHappy to adjust — just let me know.\n\nBest`,
    };

    return {
      hasConflict: true,
      conflicts: conflictTitles,
      suggestedSlots: slots,
      rescheduleEmailDraft: rescheduleDraft,
      message: `Conflict detected with: ${conflictTitles}. Suggested ${Array.isArray(slots) ? slots.length : 0} alternative slots and drafted a polite reschedule email.`,
    };
  },
  {
    name: "resolve_calendar_conflict",
    description:
      "When booking a meeting, detect calendar overlaps, find 3 alternative free slots, and generate a polite reschedule email draft.",
    schema: z.object({
      startTime: z.string().describe("Proposed start ISO datetime"),
      endTime: z.string().describe("Proposed end ISO datetime"),
      attendeeEmail: z.string().optional().describe("Attendee to address in reschedule email"),
      tenant_id: z.string().describe("Tenant ID"),
    }),
  }
);
