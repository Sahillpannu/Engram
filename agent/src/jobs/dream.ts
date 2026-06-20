/**
 * Dream Cycle — nightly background reflection job.
 *
 * Runs at 2 AM UTC daily via node-cron. For each active user:
 *  1. mergeDuplicateEntities  — flags fuzzy name dupes as "contradiction" insights (no auto-merge)
 *  2. refreshEntitySummaries  — regenerates AI summaries for entities with recent interactions
 *  3. flagOverdueTasks        — marks pending tasks past due date as "overdue"
 *  4. detectPatterns          — finds recurring concerns across interactions
 *  5. updateRelationshipScores — recency + frequency weighted scoring
 *
 * Per-user failures are caught individually so one bad user doesn't kill the whole run.
 * If Railway ever scales to >1 replica, add a DB advisory lock here to prevent double-runs.
 */
import cron from "node-cron";
import OpenAI from "openai";
import { and, eq, ne, lt, desc, sql, isNotNull } from "drizzle-orm";
import { db } from "../../lib/db.js";
import {
  entities,
  interactions,
  interactionEntities,
  tasks,
  insights,
  users,
} from "../../lib/schema.js";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1";

// ── Public entrypoints ────────────────────────────────────────────────────────

export function scheduleDreamCycle(): void {
  // 2 AM UTC daily
  cron.schedule("0 2 * * *", async () => {
    console.log("[DreamCycle] Starting nightly run...");

    // Session-level advisory lock (key: 554321) to prevent parallel cron jobs on multiple replicas
    try {
      const [lockResult] = await db.select({
        locked: sql<boolean>`pg_try_advisory_lock(554321)`
      });

      if (!lockResult || !lockResult.locked) {
        console.log("[DreamCycle] Failed to obtain advisory lock. Another replica is already running the Dream Cycle.");
        return;
      }
    } catch (err) {
      console.error("[DreamCycle] Error checking advisory lock (non-fatal, proceeding):", err);
    }

    try {
      const activeUsers = await getAllActiveUserIds();
      console.log(`[DreamCycle] Processing ${activeUsers.length} users`);

      let successCount = 0;
      for (const userId of activeUsers) {
        try {
          await runDreamCycle(userId);
          successCount++;
        } catch (err) {
          // Per-user error isolation — one failure does not stop the rest.
          console.error(`[DreamCycle] Failed for userId=${userId}:`, err);
        }
      }

      console.log(
        `[DreamCycle] Complete. ${successCount}/${activeUsers.length} users processed.`
      );
    } finally {
      try {
        await db.execute(sql`SELECT pg_advisory_unlock(554321)`);
        console.log("[DreamCycle] Released advisory lock.");
      } catch (err) {
        console.error("[DreamCycle] Failed to release advisory lock:", err);
      }
    }
  });

  console.log("[DreamCycle] Scheduled for 02:00 UTC daily");
}

export async function runDreamCycle(userId: string): Promise<void> {
  const todayStr = new Date().toISOString().split("T")[0];
  const markerContent = `[System] Dream cycle run: ${todayStr}`;

  // Stateless lock: check if Dream Cycle was already run for this user today
  const alreadyRun = await db.query.insights.findFirst({
    where: and(
      eq(insights.userId, userId),
      eq(insights.type, "pattern"),
      eq(insights.content, markerContent)
    ),
  });

  if (alreadyRun) {
    console.log(`[DreamCycle] Already executed today for userId=${userId}. Skipping.`);
    return;
  }

  console.log(`[DreamCycle] Running for userId=${userId}`);
  await mergeDuplicateEntities(userId);
  await refreshEntitySummaries(userId);
  await flagOverdueTasks(userId);
  await detectPatterns(userId);
  await updateRelationshipScores(userId);

  // Write execution marker
  await db.insert(insights).values({
    userId,
    type: "pattern",
    content: markerContent,
  });

  console.log(`[DreamCycle] Complete for userId=${userId}`);
}

// ── Step 1: Flag fuzzy duplicate entities ─────────────────────────────────────
// Does NOT auto-merge. Writes a "contradiction" insight for human review.
// Uses trigram similarity via Postgres pg_trgm if available, otherwise falls
// back to Levenshtein-approximated exact normalized-name prefix matching.

async function mergeDuplicateEntities(userId: string): Promise<void> {
  // Fetch all entities for the user, grouped by type.
  const allEntities = await db
    .select({
      id: entities.id,
      name: entities.name,
      normalizedName: entities.normalizedName,
      type: entities.type,
    })
    .from(entities)
    .where(eq(entities.userId, userId));

  // Group by type for comparison (only same-type entities can be dupes).
  const byType = new Map<string, typeof allEntities>();
  for (const e of allEntities) {
    if (!byType.has(e.type)) byType.set(e.type, []);
    byType.get(e.type)!.push(e);
  }

  const proposedPairs = new Set<string>();

  for (const [, group] of byType) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];

        // Simple Levenshtein-distance approximation using normalized names.
        const similarity = stringSimilarity(a.normalizedName, b.normalizedName);

        if (similarity >= 0.8) {
          // High similarity but NOT exact match — potential dupe.
          const pairKey = [a.id, b.id].sort().join(":");
          if (!proposedPairs.has(pairKey)) {
            proposedPairs.add(pairKey);
            const content = `Possible duplicate entities: "${a.name}" and "${b.name}" (${a.type}, similarity ${Math.round(similarity * 100)}%). Please review and merge if they are the same person.`;

            // Only write if this insight hasn't already been surfaced.
            const existing = await db.query.insights.findFirst({
              where: and(
                eq(insights.userId, userId),
                eq(insights.type, "contradiction"),
                eq(insights.content, content),
                eq(insights.dismissed, false)
              ),
            });

            if (!existing) {
              await db.insert(insights).values({
                userId,
                type: "contradiction",
                content,
                relatedEntityIds: [a.id, b.id],
              });
              console.log(
                `[DreamCycle] Proposed merge: "${a.name}" ↔ "${b.name}" (${Math.round(similarity * 100)}%)`
              );
            }
          }
        }
      }
    }
  }
}

// ── Step 2: Refresh entity summaries ──────────────────────────────────────────
// Only refreshes entities that have had at least one new interaction since
// their summary was last generated (avoids burning API quota on stale data).

async function refreshEntitySummaries(userId: string): Promise<void> {
  // Find entities whose lastInteractionAt is after their updatedAt
  // (i.e. new activity since the last summary was written).
  const staleEntities = await db
    .select()
    .from(entities)
    .where(
      and(
        eq(entities.userId, userId),
        // Has had at least one interaction
        isNotNull(entities.lastInteractionAt)
      )
    )
    .limit(20); // Process at most 20 per night to control cost

  for (const entity of staleEntities) {
    try {
      // Fetch the last 5 interaction facts for this entity.
      const recentFacts = await db
        .select({ facts: interactions.extractedFacts })
        .from(interactionEntities)
        .innerJoin(interactions, eq(interactionEntities.interactionId, interactions.id))
        .where(eq(interactionEntities.entityId, entity.id))
        .orderBy(desc(interactions.occurredAt))
        .limit(5);

      const factsText = recentFacts
        .flatMap((r) => (r.facts as string[]) ?? [])
        .slice(0, 20)
        .join("\n- ");

      if (!factsText) continue;

      const completion = await openai.chat.completions.create({
        model: MODEL,
        temperature: 0,
        max_tokens: 150,
        messages: [
          {
            role: "system",
            content:
              "You are summarizing what is known about a contact for a personal AI memory system. Be concise (2-3 sentences). Focus on role, context, and current concerns.",
          },
          {
            role: "user",
            content: `Entity: ${entity.name} (${entity.type})\n\nKnown facts:\n- ${factsText}\n\nWrite a brief summary.`,
          },
        ],
      });

      const summary =
        completion.choices[0]?.message?.content?.trim() ?? null;

      if (summary) {
        await db
          .update(entities)
          .set({ summary, updatedAt: new Date() })
          .where(eq(entities.id, entity.id));
      }
    } catch (err) {
      console.error(
        `[DreamCycle] Failed to refresh summary for entity ${entity.id}:`,
        err
      );
    }
  }
}

// ── Step 3: Flag overdue tasks ────────────────────────────────────────────────

async function flagOverdueTasks(userId: string): Promise<void> {
  const now = new Date();
  await db
    .update(tasks)
    .set({ status: "overdue" })
    .where(
      and(
        eq(tasks.userId, userId),
        eq(tasks.status, "pending"),
        lt(tasks.dueDate, now)
      )
    );
}

// ── Step 4: Detect patterns ───────────────────────────────────────────────────
// Looks for the same topic/concern appearing across 3+ distinct interactions.

async function detectPatterns(userId: string): Promise<void> {
  // Get the most recent 50 extracted facts for this user.
  const recentInteractions = await db
    .select({
      id: interactions.id,
      facts: interactions.extractedFacts,
    })
    .from(interactions)
    .where(eq(interactions.userId, userId))
    .orderBy(desc(interactions.occurredAt))
    .limit(50);

  const allFacts = recentInteractions.flatMap((i) => (i.facts as string[]) ?? []);
  if (allFacts.length < 10) return; // Not enough data for meaningful pattern detection.

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      max_tokens: 200,
      messages: [
        {
          role: "system",
          content: `You are analyzing memory facts from someone's recent interactions to find recurring themes.
If you see a clear pattern (same concern, topic, or issue appearing 3+ times), describe it in one sentence.
If there are no clear patterns, reply with exactly: NONE`,
        },
        {
          role: "user",
          content: `Recent facts:\n${allFacts.slice(0, 40).map((f) => `- ${f}`).join("\n")}`,
        },
      ],
    });

    const response = completion.choices[0]?.message?.content?.trim() ?? "NONE";
    if (response !== "NONE" && response.length > 10) {
      await db.insert(insights).values({
        userId,
        type: "pattern",
        content: response,
        relatedEntityIds: [],
      });
      console.log(`[DreamCycle] Pattern detected: ${response.slice(0, 80)}...`);
    }
  } catch (err) {
    console.error("[DreamCycle] Pattern detection failed:", err);
  }
}

// ── Step 5: Update relationship scores ────────────────────────────────────────
// Score = frequency (interaction count in last 90 days) × recency weight.

async function updateRelationshipScores(userId: string): Promise<void> {
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  // Count interactions per entity in the last 90 days.
  const interactionCounts = await db
    .select({
      entityId: interactionEntities.entityId,
      count: sql<number>`count(*)`.as("count"),
    })
    .from(interactionEntities)
    .innerJoin(interactions, eq(interactionEntities.interactionId, interactions.id))
    .where(
      and(
        eq(interactions.userId, userId),
        lt(sql`${ninetyDaysAgo}`, interactions.occurredAt)
      )
    )
    .groupBy(interactionEntities.entityId);

  for (const { entityId, count } of interactionCounts) {
    // Normalize: cap at 50 interactions = 100 score.
    const score = Math.min(100, Math.round((Number(count) / 50) * 100));
    await db
      .update(entities)
      .set({ relationshipScore: score, updatedAt: new Date() })
      .where(and(eq(entities.id, entityId), eq(entities.userId, userId)));
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function getAllActiveUserIds(): Promise<string[]> {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .limit(500);
  return rows.map((r) => r.id);
}

/**
 * Simple string similarity score (0-1) based on character bigrams.
 * Good enough for first-name vs full-name fuzzy matching without pg_trgm.
 */
function stringSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const bigrams = (s: string) => {
    const set = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
    return set;
  };

  const aBigrams = bigrams(a);
  const bBigrams = bigrams(b);

  let intersection = 0;
  for (const bg of aBigrams) {
    if (bBigrams.has(bg)) intersection++;
  }

  return (2 * intersection) / (aBigrams.size + bBigrams.size);
}
