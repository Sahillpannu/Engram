import { localCorsair } from "../lib/corsair.js";
import { storeMemory, searchMemory } from "../rag/store.js";
import { db } from "../../../lib/db.js";
import { cachedMeetings } from "../../../lib/schema.js";
import { eq, and } from "drizzle-orm";
import { publishSync } from "../../../lib/sync-bus.js";

const DEMO_MODE = process.env.DEMO_MODE === "true";

/**
 * Check if a transcript already exists in Qdrant by transcriptId.
 */
async function transcriptExistsInQdrant(
  tenantId: string,
  transcriptId: string
): Promise<boolean> {
  try {
    const results = await searchMemory(
      `transcriptId:${transcriptId}`,
      tenantId,
      "meeting" as any,
      1
    );
    return results.length > 0;
  } catch {
    return false;
  }
}

/**
 * Check if a transcript already exists in PostgreSQL cache.
 */
async function transcriptExistsInCache(
  tenantId: string,
  transcriptId: string
): Promise<boolean> {
  try {
    const existing = await db
      .select()
      .from(cachedMeetings)
      .where(
        and(
          eq(cachedMeetings.tenantId, tenantId),
          eq(cachedMeetings.transcriptId, transcriptId)
        )
      )
      .limit(1);
    return existing.length > 0;
  } catch {
    return false;
  }
}

/**
 * Upsert a meeting transcript to the PostgreSQL cache.
 */
async function upsertMeetingCache(
  tenantId: string,
  userId: string,
  data: {
    transcriptId: string;
    title: string;
    date: string;
    duration: number;
    participants: string[];
    meetingLink: string;
    summaryOverview: string;
    actionItems: string[];
    nextSteps: string[];
    transcriptText: string;
    source: string;
  }
): Promise<void> {
  try {
    // Check if exists for update vs insert
    const existing = await db
      .select()
      .from(cachedMeetings)
      .where(
        and(
          eq(cachedMeetings.tenantId, tenantId),
          eq(cachedMeetings.transcriptId, data.transcriptId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      // Update existing
      await db
        .update(cachedMeetings)
        .set({
          title: data.title,
          date: new Date(data.date),
          duration: data.duration,
          participants: data.participants,
          meetingLink: data.meetingLink,
          summaryOverview: data.summaryOverview,
          actionItems: data.actionItems,
          nextSteps: data.nextSteps,
          transcriptText: data.transcriptText,
          syncedAt: new Date(),
        })
        .where(eq(cachedMeetings.id, existing[0].id));
    } else {
      // Insert new
      await db.insert(cachedMeetings).values({
        userId,
        tenantId,
        transcriptId: data.transcriptId,
        title: data.title,
        date: new Date(data.date),
        duration: data.duration,
        participants: data.participants,
        meetingLink: data.meetingLink,
        summaryOverview: data.summaryOverview,
        actionItems: data.actionItems,
        nextSteps: data.nextSteps,
        transcriptText: data.transcriptText,
        source: data.source,
      });
    }
  } catch (err) {
    console.error(`[Meetings Ingestion] Failed to upsert cache:`, err);
    // Don't throw - cache failure shouldn't break Qdrant ingest
  }
}

/**
 * Ingests a single meeting transcript from Fireflies by transcriptId.
 * Also stores to PostgreSQL cache and notifies via SSE.
 */
export async function ingestMeetingTranscript(
  tenantId: string,
  transcriptId: string,
  userId?: string
): Promise<void> {
  console.log(`[Meetings Ingestion] Ingesting transcript ${transcriptId} for tenant ${tenantId}`);

  // Check for duplicates in both Qdrant and PG cache
  const existsInQdrant = await transcriptExistsInQdrant(tenantId, transcriptId);
  const existsInCache = await transcriptExistsInCache(tenantId, transcriptId);

  if (existsInQdrant && existsInCache) {
    console.log(`[Meetings Ingestion] Transcript ${transcriptId} already ingested, skipping`);
    return;
  }

  try {
    const t = localCorsair.withTenant(tenantId);

    let transcriptRes: any;
    let summaryRes: any;
    let isMock = DEMO_MODE && transcriptId.startsWith("mock-");

    if (isMock) {
      console.log(`[Meetings Ingestion] Using mock transcript for demo (id: ${transcriptId})`);
    } else {
      try {
        // Fetch transcript, summary, and analytics from Fireflies via localCorsair
        transcriptRes = await t.fireflies.api.transcripts.get({ transcriptId });
        summaryRes = await t.fireflies.api.transcripts.getSummary({ transcriptId });
      } catch (err: any) {
        if (DEMO_MODE) {
          console.warn(`[Meetings Ingestion] Fireflies API failed (${err.message || err}), DEMO_MODE enabled - using mock data`);
          isMock = true;
        } else {
          throw new Error(`Fireflies API failed: ${err.message || err}`);
        }
      }
    }

    if (isMock) {
      // Generate yesterday's date
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      transcriptRes = {
        transcript: {
          title: "Engram Launch Planning & Corsair Hackathon Sync",
          date: yesterday.toISOString(),
          duration: 30,
          participants: ["Hitesh", "Sarah", "Alex"],
          meeting_link: "https://zoom.us/j/9876543210",
          sentences: [
            { speaker_name: "Alex", text: "Hey everyone, let's sync on the hackathon submission." },
            { speaker_name: "Hitesh", text: "Yes, I've got the Gmail and Calendar integrations working perfectly. We need to make sure our meeting intelligence loop is bulletproof." },
            { speaker_name: "Sarah", text: "Great. I'll make sure the pitch deck highlights the Zoom and Fireflies integration." },
            { speaker_name: "Alex", text: "Awesome. I'll focus on testing the transcript search and action item extraction." },
            { speaker_name: "Hitesh", text: "Perfect. Let's make sure we verify webhook routing as well, so Pub/Sub payloads don't collide." }
          ]
        }
      };

      summaryRes = {
        transcript: {
          summary: {
            overview: "The team sync'd on the final steps for the Engram AI product demo. We discussed completing the meeting intelligence loop with Zoom and Fireflies, testing the end-to-end webhook integration, and ensuring neon database routing is fully clean.",
            action_items: [
              "Hitesh to verify the webhook routing and check Google Pub/Sub payloads for collision.",
              "Alex to write automated tests for the search_meeting_transcripts tool.",
              "Sarah to prepare the Pitch Deck and submit the hackathon project page."
            ],
            next_steps: [
              "Complete testing of the schedule -> record -> ingest -> search loop."
            ]
          }
        }
      };
    }

    const transcriptObj = transcriptRes?.transcript || {};
    const summaryObj = summaryRes?.transcript?.summary || {};

    const title = transcriptObj.title || "Untitled Meeting";
    const date = transcriptObj.date ? new Date(transcriptObj.date).toISOString() : new Date().toISOString();
    const duration = transcriptObj.duration || 0;
    const participants = transcriptObj.participants || [];
    const meetingLink = transcriptObj.meeting_link || "";

    const overview = summaryObj.overview || "";
    const actionItems = Array.isArray(summaryObj.action_items) ? summaryObj.action_items : [];
    const nextSteps = Array.isArray(summaryObj.next_steps) ? summaryObj.next_steps : [];

    const sentences = transcriptObj.sentences || [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const formattedTranscript = sentences.map((s: any) => `${s.speaker_name || "Speaker"}: ${s.text || ""}`).join("\n");

    const text = `
Meeting Title: ${title}
Date: ${date}
Duration: ${duration} minutes
Participants: ${participants.join(", ")}
Meeting Link: ${meetingLink}

Summary Overview:
${overview}

Action Items:
${actionItems.join("\n")}

Next Steps:
${nextSteps.join("\n")}

Transcript:
${formattedTranscript}
    `.trim();

    // Store chunks in Qdrant via storeMemory (skip if already exists)
    if (!existsInQdrant) {
      await storeMemory(
        text,
        "meeting" as any, // eslint-disable-line @typescript-eslint/no-explicit-any
        {
          id: transcriptId,
          type: "meeting",
          date,
          people: participants,
          title,
          duration,
          meetingLink,
          actionItems,
          nextSteps
        },
        tenantId
      );
    }

    // Upsert to PostgreSQL cache (for dashboard fast queries)
    if (userId) {
      await upsertMeetingCache(tenantId, userId, {
        transcriptId,
        title,
        date,
        duration,
        participants,
        meetingLink,
        summaryOverview: overview,
        actionItems,
        nextSteps,
        transcriptText: formattedTranscript,
        source: "fireflies",
      });
    }

    // Notify dashboard via SSE
    publishSync(tenantId, "meetings_updated", {
      transcriptId,
      title,
      date,
      actionItems: actionItems.length,
    });

    console.log(`[Meetings Ingestion] Successfully ingested transcript ${transcriptId}`);

  } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    console.error(`[Meetings Ingestion] Failed to ingest transcript ${transcriptId}:`, err.message || err);
    throw err; // Re-throw so webhook handler can retry
  }
}

/**
 * Ingests past N meeting transcripts for a tenant.
 */
export async function ingestPastMeetings(
  tenantId: string,
  userId: string,
  limit = 10
): Promise<number> {
  console.log(`[Meetings Ingestion] Syncing past meetings for tenant ${tenantId}...`);
  try {
    const t = localCorsair.withTenant(tenantId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const listRes = await t.fireflies.api.transcripts.list({ limit, mine: true }) as any;

    const transcripts = listRes?.transcripts || [];
    let successCount = 0;

    for (const item of transcripts) {
      if (item.id) {
        try {
          await ingestMeetingTranscript(tenantId, item.id, userId);
          successCount++;
        } catch (err) {
          console.error(`[Meetings Ingestion] Error ingesting transcript ${item.id}:`, err);
        }
      }
    }

    console.log(`[Meetings Ingestion] Successfully synced ${successCount}/${transcripts.length} past meetings`);

    // Notify dashboard of bulk sync completion
    publishSync(tenantId, "meetings_sync_complete", {
      syncedCount: successCount,
      totalCount: transcripts.length,
    });

    return successCount;
  } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    console.error(`[Meetings Ingestion] Failed to sync past meetings:`, err.message || err);
    throw err;
  }
}

/**
 * Dispatches Fireflies bot to join a meeting by inviting it via Zoom's addRegistrant API.
 * Per Corsair documentation: invite fred@fireflies.ai as a meeting participant.
 */
export async function dispatchFirefliesBot(
  meetingId: string,
  topic: string,
  tenantId: string
): Promise<{ success: boolean; error?: string }> {
  console.log(`[Meetings Ingestion] Dispatching Fireflies bot to meeting ${meetingId} (tenantId: ${tenantId})`);
  try {
    const t = localCorsair.withTenant(tenantId);

    // Use Corsair Zoom plugin to add Fireflies bot as a registrant
    // This is the proper method per documentation - invite fred@fireflies.ai
    const result = await t.zoom.api.meetings.addRegistrant({
      meetingId: meetingId.toString(),
      email: "fred@fireflies.ai",
      first_name: "Fireflies",
      last_name: "Notetaker",
      auto_approve: true, // Critical - ensures bot joins without host intervention
    }) as any;

    if (result && (result.success !== false)) {
      console.log(`[Meetings Ingestion] Fireflies bot successfully invited to meeting ${meetingId}`);
      return { success: true };
    }

    const errorMsg = result?.message || "Unknown error inviting Fireflies bot";
    console.error(`[Meetings Ingestion] Failed to invite Fireflies bot: ${errorMsg}`);
    return { success: false, error: errorMsg };

  } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    const errorMsg = err.message || String(err);
    console.error(`[Meetings Ingestion] Fireflies bot dispatch failed:`, errorMsg);

    if (DEMO_MODE) {
      console.log(`[Meetings Ingestion] DEMO_MODE: Simulating successful bot dispatch`);
      return { success: true };
    }

    return { success: false, error: errorMsg };
  }
}

/**
 * Get userId from tenantId by querying the database.
 * This is needed because webhooks only receive tenantId.
 */
export async function resolveUserIdFromTenant(tenantId: string): Promise<string | null> {
  try {
    const result = await db
      .select()
      .from(cachedMeetings)
      .where(eq(cachedMeetings.tenantId, tenantId))
      .limit(1);

    if (result.length > 0) {
      return result[0].userId;
    }

    // Fallback: try to find via users table corsairTenantId
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const usersResult = await (db as any).query.users.findMany({
      where: (u: any) => eq(u.corsairTenantId, tenantId),
      limit: 1,
    });

    return usersResult[0]?.id || null;
  } catch {
    return null;
  }
}
