import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJwt, extractBearerToken } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  entities,
  relationships,
  interactions,
  interactionEntities,
  tasks,
} from "@/lib/schema";
import { and, eq, or, desc, sql } from "drizzle-orm";

async function getSessionUser(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = extractBearerToken(authHeader);
      return verifyJwt(token);
    }
  } catch {}
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (token) return verifyJwt(token);
  } catch {}
  return null;
}

/**
 * GET /api/entities/:id
 *
 * Returns:
 *   profile:             the entity row
 *   relationships:       edges in both directions, each joined with the other entity's name/type
 *   recentInteractions:  last 10 interactions (via interactionEntities join), newest first
 *   openTasks:           pending tasks where relatedEntityId or ownerEntityId = id
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  // ── Profile ─────────────────────────────────────────────────────────────────
  const profile = await db.query.entities.findFirst({
    where: and(eq(entities.id, id), eq(entities.userId, user.id)),
  });

  if (!profile) {
    return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  }

  // ── Relationships — forward (entityA = this entity) ──────────────────────────
  const forwardRels = await db
    .select({
      id: relationships.id,
      direction: sql<string>`'forward'`.as("direction"),
      relation: relationships.relation,
      confidence: relationships.confidence,
      createdAt: relationships.createdAt,
      otherId: entities.id,
      otherName: entities.name,
      otherType: entities.type,
    })
    .from(relationships)
    .innerJoin(entities, eq(relationships.entityBId, entities.id))
    .where(eq(relationships.entityAId, id));

  // ── Relationships — reverse (entityB = this entity) ──────────────────────────
  const reverseRels = await db
    .select({
      id: relationships.id,
      direction: sql<string>`'reverse'`.as("direction"),
      relation: relationships.relation,
      confidence: relationships.confidence,
      createdAt: relationships.createdAt,
      otherId: entities.id,
      otherName: entities.name,
      otherType: entities.type,
    })
    .from(relationships)
    .innerJoin(entities, eq(relationships.entityAId, entities.id))
    .where(eq(relationships.entityBId, id));

  const allRelationships = [...forwardRels, ...reverseRels];

  // ── Recent interactions ───────────────────────────────────────────────────────
  const recentInteractionRows = await db
    .select({
      id: interactions.id,
      source: interactions.source,
      sourceId: interactions.sourceId,
      occurredAt: interactions.occurredAt,
      extractedFacts: interactions.extractedFacts,
      qdrantPointId: interactions.qdrantPointId,
    })
    .from(interactionEntities)
    .innerJoin(interactions, eq(interactionEntities.interactionId, interactions.id))
    .where(eq(interactionEntities.entityId, id))
    .orderBy(desc(interactions.occurredAt))
    .limit(10);

  // ── Open tasks ────────────────────────────────────────────────────────────────
  const openTaskRows = await db
    .select()
    .from(tasks)
    .where(
      and(
        eq(tasks.userId, user.id),
        eq(tasks.status, "pending"),
        or(
          eq(tasks.relatedEntityId, id),
          eq(tasks.ownerEntityId, id)
        )
      )
    )
    .limit(20);

  return NextResponse.json({
    profile,
    relationships: allRelationships,
    recentInteractions: recentInteractionRows,
    openTasks: openTaskRows,
  });
}
