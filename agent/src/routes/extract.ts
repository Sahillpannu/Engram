/**
 * POST /internal/extract
 *
 * Downstream consumer of the Qdrant write pipeline. Called by storeMemory()
 * after every successful Qdrant upsert. NOT a webhook entry-point — never
 * called directly from the Corsair/Pub-Sub routing layer.
 *
 * Security: validates the `x-internal-secret` header before doing anything.
 *
 * Flow:
 *  1. Validate internal secret.
 *  2. Atomic idempotency insert into `interactions` (onConflictDoNothing).
 *  3. Call GPT-4.1 tool-calling to extract entities, tasks, and facts.
 *  4. Resolve / upsert entities — scoped by (userId, type, normalizedName).
 *  5. Insert interactionEntities, relationships (onConflictDoNothing on dedup index).
 *  6. Insert tasks.
 *  7. Update Qdrant points with `entityIds` array payload so /api/brief can filter.
 */
import { Hono } from "hono";
import OpenAI from "openai";
import { and, eq } from "drizzle-orm";
import { db } from "../../lib/db.js";
import {
  entities,
  interactions,
  interactionEntities,
  relationships,
  tasks,
  insights,
} from "../../lib/schema.js";
import { qdrantClient } from "../lib/qdrant.js";
import { embedText } from "../rag/embedder.js";

export const extractRouter = new Hono();

const COLLECTION = process.env.QDRANT_COLLECTION!;
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Shared internal secret check
function checkSecret(req: { header: (key: string) => string | undefined }): boolean {
  const expected =
    process.env.INTERNAL_WEBHOOK_SECRET ||
    process.env.CORSAIR_WEBHOOK_SECRET ||
    "";
  return !!expected && req.header("x-internal-secret") === expected;
}

/**
 * POST /internal/search-by-entity
 * Performs a Qdrant vector scroll filtered by entityId from the entityIds array payload.
 * Used by /api/brief to add semantic nuance beyond structured DB queries.
 */
extractRouter.post("/search-by-entity", async (c) => {
  if (!checkSecret(c.req)) return c.json({ error: "Unauthorized" }, 401);

  const body = await c.req.json().catch(() => null);
  const { entityId, query, limit = 5 } = (body ?? {}) as {
    entityId?: string;
    query?: string;
    limit?: number;
  };

  if (!entityId) return c.json({ error: "Missing entityId" }, 400);

  try {
    // Use vector search if a query is provided; fall back to scroll for browse.
    let results: Array<{ content: string; score: number }> = [];

    if (query) {
      const vector = await embedText(query);
      const searchResult = await qdrantClient.search(COLLECTION, {
        vector,
        limit,
        filter: {
          must: [
            { key: "entityIds", match: { value: entityId } },
          ],
        },
        with_payload: true,
      });
      results = searchResult.map((r) => ({
        content: String(r.payload?.content ?? ""),
        score: r.score,
      }));
    } else {
      const scrollResult = await qdrantClient.scroll(COLLECTION, {
        filter: {
          must: [
            { key: "entityIds", match: { value: entityId } },
          ],
        },
        limit,
        with_payload: true,
      });
      results = scrollResult.points.map((r) => ({
        content: String(r.payload?.content ?? ""),
        score: 1.0,
      }));
    }

    return c.json({ results });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[search-by-entity] Qdrant error:", msg);
    return c.json({ error: msg }, 500);
  }
});



// ── Extraction tool schema ────────────────────────────────────────────────────

const extractionTool: OpenAI.Chat.ChatCompletionTool = {
  type: "function",
  function: {
    name: "extract_memory_entities",
    description:
      "Extract structured entities and facts from a single interaction (email, meeting transcript, or calendar event).",
    parameters: {
      type: "object",
      properties: {
        people: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              email: {
                type: "string",
                description: "Empty string if unknown. Never infer.",
              },
              company: {
                type: "string",
                description: "Empty string if unknown.",
              },
              relationship: {
                type: "string",
                description:
                  "e.g. potential customer, colleague, vendor, friend",
              },
            },
            required: ["name"],
          },
        },
        companies: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              context: { type: "string" },
            },
            required: ["name"],
          },
        },
        projects: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              status: { type: "string" },
            },
            required: ["name"],
          },
        },
        tasks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              description: { type: "string" },
              owner: {
                type: "string",
                description:
                  "Name of the person responsible. Empty string if unclear.",
              },
              dueDate: {
                type: "string",
                description: "ISO date if mentioned, else empty string.",
              },
            },
            required: ["description"],
          },
        },
        facts: {
          type: "array",
          items: { type: "string" },
        },
        relationships: {
          type: "array",
          items: {
            type: "object",
            properties: {
              entityA: { type: "string" },
              relation: { type: "string" },
              entityB: { type: "string" },
            },
            required: ["entityA", "relation", "entityB"],
          },
        },
      },
      required: [
        "people",
        "companies",
        "projects",
        "tasks",
        "facts",
        "relationships",
      ],
    },
  },
};

// ── Entity resolution ─────────────────────────────────────────────────────────

type EntityType = "person" | "company" | "project" | "topic";

async function lookupOrResolveEntity(
  userId: string,
  name: string
): Promise<typeof entities.$inferSelect> {
  const normalized = name.trim().toLowerCase();

  for (const type of ["person", "company", "project", "topic"] as const) {
    const existing = await db.query.entities.findFirst({
      where: and(
        eq(entities.userId, userId),
        eq(entities.type, type),
        eq(entities.normalizedName, normalized)
      ),
    });
    if (existing) return existing;
  }

  return resolveEntity(userId, { name, type: "person" });
}

async function resolveEntity(
  userId: string,
  candidate: {
    name: string;
    email?: string;
    type: EntityType;
  }
): Promise<typeof entities.$inferSelect> {
  // Email is the strongest dedup signal for persons — check first.
  if (candidate.email && candidate.type === "person") {
    const byEmail = await db.query.entities.findFirst({
      where: and(
        eq(entities.userId, userId),
        eq(entities.primaryEmail, candidate.email)
      ),
    });
    if (byEmail) return byEmail;
  }

  const normalized = candidate.name.trim().toLowerCase();

  // Scope by both type AND normalizedName — prevents a project and a company
  // with the same name from colliding into a single entity row.
  const byName = await db.query.entities.findFirst({
    where: and(
      eq(entities.userId, userId),
      eq(entities.type, candidate.type),
      eq(entities.normalizedName, normalized)
    ),
  });
  if (byName) return byName;

  // Not found — create a new entity.
  const [created] = await db
    .insert(entities)
    .values({
      userId,
      type: candidate.type,
      name: candidate.name,
      normalizedName: normalized,
      primaryEmail:
        candidate.type === "person" && candidate.email
          ? candidate.email
          : null,
    })
    .returning();

  return created;
}

// ── Main route ────────────────────────────────────────────────────────────────

extractRouter.post("/extract", async (c) => {
  if (!checkSecret(c.req)) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // ── 2. Parse body ─────────────────────────────────────────────────────────────
  const body = await c.req.json().catch(() => null);
  if (!body) return c.json({ error: "Invalid JSON body" }, 400);

  const {
    userId,
    tenantId,
    source,
    sourceId,
    occurredAt,
    rawContent,
    qdrantPointId,
  } = body as {
    userId?: string;
    tenantId?: string;
    source?: string;
    sourceId?: string;
    occurredAt?: string;
    rawContent?: string;
    qdrantPointId?: string;
  };

  if (!userId || !source || !sourceId || !occurredAt || !rawContent) {
    return c.json(
      { error: "Missing required fields: userId, source, sourceId, occurredAt, rawContent" },
      400
    );
  }

  const validSources = ["gmail", "calendar", "zoom", "fireflies"] as const;
  if (!validSources.includes(source as (typeof validSources)[number])) {
    return c.json({ error: `Invalid source: ${source}` }, 400);
  }

  // ── 3. Idempotency & Lifecycle Check ─────────────────────────────────────────
  let interactionId: string;
  const existing = await db.query.interactions.findFirst({
    where: and(
      eq(interactions.userId, userId),
      eq(interactions.source, source as any),
      eq(interactions.sourceId, sourceId)
    ),
  });

  if (existing) {
    if (existing.extractionStatus === "processed") {
      console.log(
        `[Extract] Duplicate delivery skipped (already processed) — userId=${userId} source=${source} sourceId=${sourceId}`
      );
      return c.json({ success: true, duplicate: true });
    }
    interactionId = existing.id;
    console.log(
      `[Extract] Reprocessing interaction (status=${existing.extractionStatus}) — userId=${userId} source=${source} sourceId=${sourceId}`
    );
  } else {
    const [inserted] = await db
      .insert(interactions)
      .values({
        userId,
        source: source as (typeof validSources)[number],
        sourceId,
        occurredAt: new Date(occurredAt),
        rawContent,
        qdrantPointId: qdrantPointId ?? null,
        extractionStatus: "pending",
      })
      .returning({ id: interactions.id });
    interactionId = inserted.id;
  }

  try {
    // ── 4. GPT-4.1 structured extraction ─────────────────────────────────────────
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1",
      temperature: 0,
      tools: [extractionTool],
      tool_choice: { type: "function", function: { name: "extract_memory_entities" } },
      messages: [
        {
          role: "system",
          content: `You are a structured data extractor for a personal AI memory system.
Extract only what is explicitly present in the interaction text — never infer or fabricate.
Do NOT infer email addresses. Skip the inbox owner (Hitesh) unless he is explicitly the subject of a fact.
Keep facts concise and specific.

Reference Date (for relative date resolution like "next Friday", "tomorrow"): ${new Date(occurredAt).toUTCString()} (${occurredAt}).
Resolve all relative tasks/commitment due dates to absolute ISO 8601 dates (e.g. YYYY-MM-DD) based on this Reference Date. If no due date or relative timeframe is mentioned, leave it empty.`,
        },
        {
          role: "user",
          content: `Extract entities and facts from this ${source} interaction:\n\n${rawContent.slice(0, 6000)}`,
        },
      ],
    });

    const toolCall = (completion.choices[0]?.message?.tool_calls?.[0] as any);
    if (!toolCall?.function?.arguments) {
      throw new Error("No tool call arguments returned from GPT-4.1");
    }
    const extracted = JSON.parse(toolCall.function.arguments) as {
      people: Array<{ name: string; email?: string; company?: string; relationship?: string }>;
      companies: Array<{ name: string; context?: string }>;
      projects: Array<{ name: string; status?: string }>;
      tasks: Array<{ description: string; owner?: string; dueDate?: string }>;
      facts: string[];
      relationships: Array<{ entityA: string; relation: string; entityB: string }>;
    };

    // ── 5. Resolve entities ───────────────────────────────────────────────────────
    const resolvedEntityIds: string[] = [];
    const resolvedMap = new Map<string, typeof entities.$inferSelect>();

    // People
    for (const person of extracted.people ?? []) {
      if (!person.name?.trim()) continue;
      try {
        const entity = await resolveEntity(userId, {
          name: person.name,
          email: person.email || undefined,
          type: "person",
        });
        resolvedEntityIds.push(entity.id);
        resolvedMap.set(person.name.toLowerCase().trim(), entity);

        // Link person → company if provided
        if (person.company?.trim()) {
          const companyEntity = await resolveEntity(userId, {
            name: person.company,
            type: "company",
          });
          resolvedEntityIds.push(companyEntity.id);
          resolvedMap.set(person.company.toLowerCase().trim(), companyEntity);

          await db
            .insert(relationships)
            .values({
              userId,
              entityAId: entity.id,
              relation: "works_at",
              entityBId: companyEntity.id,
              sourceInteractionId: interactionId,
            })
            .onConflictDoNothing();
        }
      } catch (err) {
        console.error("[Extract] Failed to resolve person:", person.name, err);
      }
    }

    // Companies
    for (const company of extracted.companies ?? []) {
      if (!company.name?.trim()) continue;
      try {
        const entity = await resolveEntity(userId, {
          name: company.name,
          type: "company",
        });
        resolvedEntityIds.push(entity.id);
        resolvedMap.set(company.name.toLowerCase().trim(), entity);
      } catch (err) {
        console.error("[Extract] Failed to resolve company:", company.name, err);
      }
    }

    // Projects
    for (const project of extracted.projects ?? []) {
      if (!project.name?.trim()) continue;
      try {
        const entity = await resolveEntity(userId, {
          name: project.name,
          type: "project",
        });
        resolvedEntityIds.push(entity.id);
        resolvedMap.set(project.name.toLowerCase().trim(), entity);
      } catch (err) {
        console.error("[Extract] Failed to resolve project:", project.name, err);
      }
    }

    // ── 6. Insert interactionEntities ─────────────────────────────────────────────
    // Will be populated after resolving relationships and tasks as well

    // ── 7. Insert extracted relationships ─────────────────────────────────────────
    for (const rel of extracted.relationships ?? []) {
      if (!rel.entityA?.trim() || !rel.entityB?.trim() || !rel.relation?.trim()) continue;
      try {
        const nameA = rel.entityA.toLowerCase().trim();
        const nameB = rel.entityB.toLowerCase().trim();

        let entityA = resolvedMap.get(nameA);
        if (!entityA) {
          entityA = await lookupOrResolveEntity(userId, rel.entityA);
          resolvedEntityIds.push(entityA.id);
          resolvedMap.set(nameA, entityA);
        }

        let entityB = resolvedMap.get(nameB);
        if (!entityB) {
          entityB = await lookupOrResolveEntity(userId, rel.entityB);
          resolvedEntityIds.push(entityB.id);
          resolvedMap.set(nameB, entityB);
        }

        await db
          .insert(relationships)
          .values({
            userId,
            entityAId: entityA.id,
            relation: rel.relation,
            entityBId: entityB.id,
            sourceInteractionId: interactionId,
          })
          .onConflictDoNothing();
      } catch (err) {
        console.error("[Extract] Failed to insert relationship:", rel, err);
      }
    }

    // ── 8. Insert tasks ───────────────────────────────────────────────────────────
    for (const task of extracted.tasks ?? []) {
      if (!task.description?.trim()) continue;
      try {
        let ownerEntityId: string | undefined;
        if (task.owner?.trim()) {
          const ownerName = task.owner.toLowerCase().trim();
          let ownerEntity = resolvedMap.get(ownerName);
          if (!ownerEntity) {
            ownerEntity = await lookupOrResolveEntity(userId, task.owner);
            resolvedEntityIds.push(ownerEntity.id);
            resolvedMap.set(ownerName, ownerEntity);
          }
          ownerEntityId = ownerEntity.id;
        }
        await db.insert(tasks).values({
          userId,
          description: task.description,
          ownerEntityId: ownerEntityId ?? null,
          sourceInteractionId: interactionId,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          status: "pending",
        });
      } catch (err) {
        console.error("[Extract] Failed to insert task:", task.description, err);
      }
    }

    // Deduplicate resolved entities
    const uniqueEntityIds = [...new Set(resolvedEntityIds)];

    // Create interaction mapping for all involved entities
    for (const entityId of uniqueEntityIds) {
      await db
        .insert(interactionEntities)
        .values({ interactionId, entityId })
        .onConflictDoNothing();
    }

    // ── 9. Update lastInteractionAt on all resolved entities
    if (uniqueEntityIds.length > 0) {
      const now = new Date();
      for (const entityId of uniqueEntityIds) {
        await db
          .update(entities)
          .set({ lastInteractionAt: now, updatedAt: now })
          .where(eq(entities.id, entityId));
      }
    }

    // ── 10. Backfill Qdrant points with entityIds array ───────────────────────────
    if (uniqueEntityIds.length > 0 && sourceId) {
      try {
        let offset: string | number | undefined = undefined;
        let allPointIds: string[] = [];

        while (true) {
          const scrollResult = await qdrantClient.scroll(COLLECTION, {
            filter: {
              must: [
                {
                  key: "source_id",
                  match: { value: sourceId },
                },
              ],
            },
            limit: 50,
            with_payload: false,
            offset,
          });

          const pointIds = scrollResult.points.map((p) => p.id as string);
          allPointIds.push(...pointIds);

          if (!scrollResult.next_page_offset || pointIds.length < 50) {
            break;
          }
          offset = scrollResult.next_page_offset;
        }

        if (allPointIds.length > 0) {
          await qdrantClient.setPayload(COLLECTION, {
            payload: { entityIds: uniqueEntityIds },
            points: allPointIds,
          });
          console.log(
            `[Extract] Backfilled ${allPointIds.length} Qdrant point(s) with entityIds for sourceId=${sourceId}`
          );
        } else {
          console.log(
            `[Extract] No Qdrant points found for sourceId=${sourceId} — skipping payload backfill`
          );
        }
      } catch (err) {
        console.error("[Extract] Qdrant setPayload failed:", err);
      }
    }

    // ── 11. Update status to processed and save extracted facts ─────────────────
    await db
      .update(interactions)
      .set({
        extractionStatus: "processed",
        extractedFacts: extracted.facts ?? [],
      })
      .where(eq(interactions.id, interactionId));

    console.log(
      `[Extract] Done — interactionId=${interactionId} entities=${uniqueEntityIds.length} ` +
      `tasks=${extracted.tasks?.length ?? 0} facts=${extracted.facts?.length ?? 0}`
    );

    return c.json({
      success: true,
      interactionId,
      entityIds: uniqueEntityIds,
      factsCount: extracted.facts?.length ?? 0,
      tasksCount: extracted.tasks?.length ?? 0,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[Extract] Extraction processing failed:", msg);
    try {
      await db
        .update(interactions)
        .set({ extractionStatus: "failed" })
        .where(eq(interactions.id, interactionId));
    } catch (dbErr) {
      console.error("[Extract] Failed to set interaction status to failed:", dbErr);
    }
    return c.json({ error: `Extraction processing failed: ${msg}` }, 500);
  }
});
