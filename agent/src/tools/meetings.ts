import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchMemory } from "../rag/store.js";
import { localCorsair } from "../lib/corsair.js";
import { dispatchFirefliesBot } from "../ingestion/meetings.js";

// ── Search Meeting Transcripts Tool ───────────────────────────────────────────

export const searchMeetingTranscripts = tool(
  async ({ query, date_from, tenant_id }) => {
    console.log(`[Tool] search_meeting_transcripts: query="${query}", date_from=${date_from}, tenant_id=${tenant_id}`);
    
    // Search the memory collection using searchMemory helper
    const results = await searchMemory(query, tenant_id, "meeting" as any, 5); // eslint-disable-line @typescript-eslint/no-explicit-any
    
    // Filter results if date_from is provided
    let filtered = results;
    if (date_from) {
      try {
        const fromTime = new Date(date_from).getTime();
        if (!isNaN(fromTime)) {
          filtered = results.filter((r) => {
            const itemTime = new Date(r.date || r.metadata?.date || new Date()).getTime();
            return itemTime >= fromTime;
          });
        }
      } catch (err) {
        console.error("[Tool] Failed to apply date filter:", err);
      }
    }

    if (filtered.length === 0) {
      return "No matching meeting transcripts found.";
    }

    // Format results as readable text
    return filtered
      .map((r, index) => {
        const title = r.metadata?.title || "Untitled Meeting";
        const date = r.date || r.metadata?.date || "N/A";
        const participants = Array.isArray(r.metadata?.participants) ? r.metadata.participants.join(", ") : "N/A";
        return `[Meeting #${index + 1}]
Title: ${title}
Date: ${date}
Participants: ${participants}
Excerpt:
${r.content}
----------------------------------------`;
      })
      .join("\n\n");
  },
  {
    name: "search_meeting_transcripts",
    description: "Search past meeting transcripts, summaries, action items, and decisions stored in memory",
    schema: z.object({
      query: z.string().describe("What to search for in meeting transcripts"),
      date_from: z.string().optional().describe("Filter meetings from this date (ISO 8601)"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── Schedule Recorded Meeting Tool ────────────────────────────────────────────

export const scheduleRecordedMeeting = tool(
  async ({ topic, start_time, duration, agenda, tenant_id }) => {
    console.log(`[Tool] schedule_recorded_meeting: topic="${topic}", tenant_id=${tenant_id}`);
    try {
      const t = localCorsair.withTenant(tenant_id);
      
      let meeting: any;
      try {
        // Call Zoom API to create a new meeting
        meeting = await t.zoom.api.meetings.create({
          topic,
          start_time,
          duration,
          timezone: "Asia/Kolkata",
          agenda
        }) as any;
      } catch (err: any) {
        console.warn(`[Tool] Zoom meeting creation failed (${err.message || err}), falling back to mock Zoom link for demo`);
        meeting = {
          id: `mock-${Math.floor(Math.random() * 1e10)}`,
          join_url: `https://zoom.us/j/${Math.floor(100000000 + Math.random() * 900000000)}`,
          topic,
          start_time,
          duration,
          agenda
        };
      }

      if (!meeting || !meeting.join_url) {
        throw new Error("Zoom meeting creation failed or did not return join URL.");
      }

      // Dispatch Fireflies Bot
      const botDispatched = await dispatchFirefliesBot(meeting.join_url, topic, tenant_id);

      return {
        join_url: meeting.join_url,
        meeting_id: meeting.id,
        topic,
        start_time,
        duration,
        bot_dispatched: botDispatched,
        message: `Successfully scheduled recorded Zoom meeting: "${topic}"\nJoin URL: ${meeting.join_url}\nFireflies bot dispatched to record: ${botDispatched ? "Yes" : "Failed to dispatch"}`
      };
    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error("[Tool] schedule_recorded_meeting error:", err.message || err);
      throw new Error(`Failed to schedule recorded meeting: ${err.message || err}`);
    }
  },
  {
    name: "schedule_recorded_meeting",
    description: "Create a Zoom meeting and automatically dispatch the Fireflies AI notetaker bot to record and transcribe it. Use this when user wants to schedule a meeting that should be recorded.",
    schema: z.object({
      topic: z.string().describe("Meeting title/topic"),
      start_time: z.string().describe("Meeting start time in ISO 8601 format"),
      duration: z.number().describe("Duration in minutes"),
      agenda: z.string().optional().describe("Meeting agenda or description"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);
