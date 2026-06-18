import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchMemory } from "../rag/store.js";
import { localCorsair } from "../lib/corsair.js";
import { dispatchFirefliesBot } from "../ingestion/meetings.js";
import { db } from "../../../lib/db.js";
import { cachedMeetings } from "../../../lib/schema.js";
import { eq, gte, and } from "drizzle-orm";

const DEMO_MODE = process.env.DEMO_MODE === "true";

// ── Search Meeting Transcripts Tool ───────────────────────────────────────────

export const searchMeetingTranscripts = tool(
  async ({ query, date_from, tenant_id }) => {
    console.log(`[Tool] search_meeting_transcripts: query="${query}", date_from=${date_from}, tenant_id=${tenant_id}`);

    // First, search the PG cache for faster hits on recent meetings
    let cacheResults: any[] = [];
    try {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      cacheResults = await db
        .select()
        .from(cachedMeetings)
        .where(
          and(
            eq(cachedMeetings.tenantId, tenant_id),
            gte(cachedMeetings.date, thirtyDaysAgo)
          )
        )
        .limit(10);
    } catch (err) {
      console.error("[Tool] Failed to query cached meetings:", err);
    }

    // Search the memory collection using searchMemory helper (semantic search)
    const vectorResults = await searchMemory(query, tenant_id, "meeting" as any, 5); // eslint-disable-line @typescript-eslint/no-explicit-any

    // Combine and deduplicate results
    const seenIds = new Set<string>();
    let combinedResults = [...vectorResults];

    for (const cacheItem of cacheResults) {
      if (!seenIds.has(cacheItem.transcriptId)) {
        seenIds.add(cacheItem.transcriptId);
        // Check if this transcript is already in vector results
        const exists = vectorResults.some(r => r.metadata?.id === cacheItem.transcriptId);
        if (!exists) {
          // Add cache item as a search result
          combinedResults.push({
            content: cacheItem.summaryOverview || cacheItem.transcriptText?.slice(0, 500) || "",
            date: cacheItem.date?.toISOString(),
            metadata: {
              id: cacheItem.transcriptId,
              title: cacheItem.title,
              participants: cacheItem.participants,
              actionItems: cacheItem.actionItems,
            }
          });
        }
      }
    }

    // Filter results if date_from is provided
    let filtered = combinedResults;
    if (date_from) {
      try {
        const fromTime = new Date(date_from).getTime();
        if (!isNaN(fromTime)) {
          filtered = combinedResults.filter((r) => {
            const itemTime = new Date(r.date || r.metadata?.date || new Date()).getTime();
            return itemTime >= fromTime;
          });
        }
      } catch (err) {
        console.error("[Tool] Failed to apply date filter:", err);
      }
    }

    if (filtered.length === 0) {
      return "No matching meeting transcripts found. The user may not have any recorded meetings yet, or you might need to ask them to connect Zoom and Fireflies.";
    }

    // Format results as readable text
    return filtered
      .map((r, index) => {
        const title = r.metadata?.title || "Untitled Meeting";
        const date = r.date || r.metadata?.date || "N/A";
        const participants = Array.isArray(r.metadata?.participants) ? r.metadata.participants.join(", ") : "N/A";
        const actionItems = Array.isArray(r.metadata?.actionItems) && r.metadata.actionItems.length > 0
          ? `\nAction Items: ${r.metadata.actionItems.join("; ")}`
          : "";

        return `[Meeting #${index + 1}]
Title: ${title}
Date: ${date}
Participants: ${participants}${actionItems}
Excerpt:
${r.content?.slice(0, 800)}
----------------------------------------`;
      })
      .join("\n\n");
  },
  {
    name: "search_meeting_transcripts",
    description: "Search past meeting transcripts, summaries, action items, and decisions stored in memory. Use this when the user asks about what was discussed in meetings, decisions made, or action items assigned.",
    schema: z.object({
      query: z.string().describe("What to search for in meeting transcripts (e.g., 'product roadmap decisions', 'action items for engineering')"),
      date_from: z.string().optional().describe("Filter meetings from this date (ISO 8601 format, e.g., '2024-01-01')"),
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
        if (DEMO_MODE) {
          console.warn(`[Tool] Zoom meeting creation failed (${err.message || err}), DEMO_MODE enabled - using mock data`);
          meeting = {
            id: `mock-${Math.floor(Math.random() * 1e10)}`,
            join_url: `https://zoom.us/j/${Math.floor(100000000 + Math.random() * 900000000)}`,
            topic,
            start_time,
            duration,
            agenda
          };
        } else {
          throw new Error(`Zoom meeting creation failed: ${err.message || err}`);
        }
      }

      if (!meeting || !meeting.join_url) {
        throw new Error("Zoom meeting creation failed or did not return join URL.");
      }

      // Dispatch Fireflies Bot using the meeting ID (not URL)
      // Per Corsair docs: invite fred@fireflies.ai via addRegistrant
      const dispatchResult = await dispatchFirefliesBot(
        meeting.id.toString(),
        topic,
        tenant_id
      );

      if (!dispatchResult.success && !DEMO_MODE) {
        throw new Error(`Failed to dispatch Fireflies bot: ${dispatchResult.error || "Unknown error"}`);
      }

      const botDispatched = dispatchResult.success || DEMO_MODE;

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
    description: "Create a Zoom meeting and automatically dispatch the Fireflies AI notetaker bot to record and transcribe it. Use this when user wants to schedule a meeting that should be recorded and made searchable in their meeting memory.",
    schema: z.object({
      topic: z.string().describe("Meeting title/topic"),
      start_time: z.string().describe("Meeting start time in ISO 8601 format (e.g., '2024-06-20T14:00:00Z')"),
      duration: z.number().describe("Duration in minutes"),
      agenda: z.string().optional().describe("Meeting agenda or description"),
      tenant_id: z.string().describe("The tenant/user ID"),
    }),
  }
);

// ── List Upcoming Meetings Tool ───────────────────────────────────────────────

export const listUpcomingMeetings = tool(
  async ({ tenant_id, limit, days_ahead }) => {
    console.log(`[Tool] list_upcoming_meetings: tenant_id=${tenant_id}, limit=${limit}, days_ahead=${days_ahead}`);
    try {
      const t = localCorsair.withTenant(tenant_id);

      // Get upcoming meetings from Zoom via Corsair
      let zoomMeetings: any[] = [];
      try {
        const now = new Date();
        const futureDate = new Date(now.getTime() + days_ahead * 24 * 60 * 60 * 1000);

        const result = await t.zoom.db.meetings.search({
          data: {
            start_time: {
              gte: now.toISOString(),
              lte: futureDate.toISOString(),
            }
          },
          limit,
        }) as any;

        zoomMeetings = result?.meetings || [];
      } catch (err: any) {
        if (!DEMO_MODE) {
          console.error("[Tool] Failed to fetch Zoom meetings:", err.message || err);
        }
      }

      // Get upcoming calendar events that might have Zoom links
      let calendarEvents: any[] = [];
      try {
        const result = await t.run("googlecalendar.api.events.getMany", {
          timeMin: new Date().toISOString(),
          timeMax: new Date(Date.now() + days_ahead * 24 * 60 * 60 * 1000).toISOString(),
          maxResults: limit,
        }) as any;

        calendarEvents = result?.items || [];
      } catch (err: any) {
        // Calendar might not be connected, that's ok
        console.log("[Tool] Calendar not available or not connected:", err.message || err);
      }

      // Combine and deduplicate (if same meeting exists in both)
      const combined = [...zoomMeetings];
      const seenUrls = new Set(zoomMeetings.map((m: any) => m.join_url));

      for (const event of calendarEvents) {
        const location = event.location || "";
        const description = event.description || "";

        // Check if this event has a Zoom link
        const zoomUrlMatch = (location + " " + description).match(/https:\/\/\w+\.zoom\.us\/j\/\d+/);
        if (zoomUrlMatch && !seenUrls.has(zoomUrlMatch[0])) {
          combined.push({
            id: event.id,
            topic: event.summary,
            start_time: event.start?.dateTime || event.start?.date,
            duration: event.end?.dateTime
              ? Math.round((new Date(event.end.dateTime).getTime() - new Date(event.start.dateTime).getTime()) / 60000)
              : 60,
            join_url: zoomUrlMatch[0],
            agenda: event.description,
            source: "calendar",
          });
          seenUrls.add(zoomUrlMatch[0]);
        }
      }

      // Sort by start time
      combined.sort((a: any, b: any) => {
        const aTime = new Date(a.start_time || a.startTime || a.start?.dateTime).getTime();
        const bTime = new Date(b.start_time || b.startTime || b.start?.dateTime).getTime();
        return aTime - bTime;
      });

      // Take limit
      const limited = combined.slice(0, limit);

      if (limited.length === 0) {
        return "No upcoming meetings found. The user may not have any scheduled Zoom meetings or their calendar may not be connected.";
      }

      return limited.map((m: any, index: number) => {
        const startTime = m.start_time || m.startTime || m.start?.dateTime;
        const formattedTime = startTime ? new Date(startTime).toLocaleString() : "TBD";
        const source = m.source === "calendar" ? " (from Calendar)" : "";

        return `[Meeting #${index + 1}]${source}
Title: ${m.topic || m.summary || "Untitled"}
Time: ${formattedTime}
Duration: ${m.duration || 60} minutes
Join URL: ${m.join_url || m.hangoutLink || "N/A"}
${m.agenda ? `Agenda: ${m.agenda.slice(0, 200)}` : ""}
----------------------------------------`;
      }).join("\n\n");

    } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      console.error("[Tool] list_upcoming_meetings error:", err.message || err);
      throw new Error(`Failed to list upcoming meetings: ${err.message || err}`);
    }
  },
  {
    name: "list_upcoming_meetings",
    description: "List upcoming Zoom meetings and calendar events with meeting links. Use this when the user asks about their schedule or wants to know what meetings are coming up.",
    schema: z.object({
      tenant_id: z.string().describe("The tenant/user ID"),
      limit: z.number().default(10).describe("Maximum number of meetings to return"),
      days_ahead: z.number().default(7).describe("Number of days to look ahead for meetings"),
    }),
  }
);
