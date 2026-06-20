import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJwt, extractBearerToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { entities, relationships, interactions, interactionEntities, tasks } from "@/lib/schema";
import { and, eq, or, desc, ilike } from "drizzle-orm";
import OpenAI from "openai";

const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";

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
 * POST /api/brief
 * Body: { entityName: string }
 *
 * Generates an AI briefing about a specific person/company/project.
 * Combines structured Postgres data with relevant Qdrant vector search results.
 *
 * Returns 300 if the name is ambiguous (multiple matches), so the UI can
 * display a disambiguation list for the user to select from.
 */
export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body?.entityName?.trim()) {
    return NextResponse.json({ error: "Missing entityName" }, { status: 400 });
  }

  const normalized = (body.entityName as string).trim().toLowerCase();

  // ── 1. Resolve entity ─────────────────────────────────────────────────────────
  const matches = await db
    .select()
    .from(entities)
    .where(
      and(
        eq(entities.userId, user.id),
        or(
          ilike(entities.normalizedName, normalized),
          ilike(entities.name, `%${body.entityName.trim()}%`)
        )
      )
    )
    .limit(10);

  if (matches.length === 0) {
    return NextResponse.json({ error: `No entity found for: ${body.entityName}` }, { status: 404 });
  }

  // Ambiguity: multiple distinct entities match — ask the UI to disambiguate.
  if (matches.length > 1) {
    return NextResponse.json(
      {
        ambiguous: true,
        message: `Multiple entities match "${body.entityName}". Please select one.`,
        matches: matches.map((e) => ({
          id: e.id,
          name: e.name,
          type: e.type,
          primaryEmail: e.primaryEmail,
          lastInteractionAt: e.lastInteractionAt,
        })),
      },
      { status: 200 }
    );
  }

  const entity = matches[0];

  // ── 2. Structured context from Postgres ───────────────────────────────────────

  const [forwardRels, reverseRels, recentInteractionRows, openTaskRows] =
    await Promise.all([
      db
        .select({
          relation: relationships.relation,
          otherName: entities.name,
          otherType: entities.type,
        })
        .from(relationships)
        .innerJoin(entities, eq(relationships.entityBId, entities.id))
        .where(eq(relationships.entityAId, entity.id))
        .limit(20),

      db
        .select({
          relation: relationships.relation,
          otherName: entities.name,
          otherType: entities.type,
        })
        .from(relationships)
        .innerJoin(entities, eq(relationships.entityAId, entities.id))
        .where(eq(relationships.entityBId, entity.id))
        .limit(20),

      db
        .select({
          source: interactions.source,
          occurredAt: interactions.occurredAt,
          extractedFacts: interactions.extractedFacts,
        })
        .from(interactionEntities)
        .innerJoin(interactions, eq(interactionEntities.interactionId, interactions.id))
        .where(eq(interactionEntities.entityId, entity.id))
        .orderBy(desc(interactions.occurredAt))
        .limit(10),

      db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.userId, user.id),
            eq(tasks.status, "pending"),
            or(
              eq(tasks.relatedEntityId, entity.id),
              eq(tasks.ownerEntityId, entity.id)
            )
          )
        )
        .limit(10),
    ]);

  // ── 3. Qdrant vector search filtered by entityId ──────────────────────────────
  let vectorChunks: Array<{ content: string; score: number }> = [];
  try {
    const qdrantRes = await fetch(`${AGENT_URL}/internal/search-by-entity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret":
          process.env.INTERNAL_WEBHOOK_SECRET ||
          process.env.CORSAIR_WEBHOOK_SECRET ||
          "",
      },
      body: JSON.stringify({ entityId: entity.id, limit: 5 }),
    });
    if (qdrantRes.ok) {
      const data = await qdrantRes.json() as { results?: Array<{ content: string; score: number }> };
      vectorChunks = data.results ?? [];
    }
  } catch (err) {
    console.warn("[/api/brief] Qdrant entity search failed (non-fatal):", err);
  }

  // ── 4. Compose context block ──────────────────────────────────────────────────
  const allRels = [
    ...forwardRels.map((r) => `${entity.name} ${r.relation} ${r.otherName}`),
    ...reverseRels.map((r) => `${r.otherName} ${r.relation} ${entity.name}`),
  ];

  const interactionSummary = recentInteractionRows
    .map((i) => {
      const facts = (i.extractedFacts as string[]) ?? [];
      return `[${i.source}] ${new Date(i.occurredAt).toLocaleDateString()} — ${facts.slice(0, 3).join("; ") || "no extracted facts"}`;
    })
    .join("\n");

  const taskSummary = openTaskRows
    .map((t) => `• ${t.description}${t.dueDate ? ` (due ${new Date(t.dueDate).toLocaleDateString()})` : ""}`)
    .join("\n");

  const vectorContext = vectorChunks
    .map((c) => `[memory] ${c.content}`)
    .join("\n\n");

  const contextBlock = `
## Entity Profile
Name: ${entity.name}
Type: ${entity.type}
Email: ${entity.primaryEmail ?? "unknown"}
Summary: ${entity.summary ?? "not yet generated"}
Relationship score: ${entity.relationshipScore ?? 50}/100
Last interaction: ${entity.lastInteractionAt ? new Date(entity.lastInteractionAt).toLocaleDateString() : "never"}

## Relationships
${allRels.length > 0 ? allRels.join("\n") : "None on record"}

## Recent Interactions (last 10)
${interactionSummary || "No interactions recorded yet"}

## Open Commitments
${taskSummary || "No pending tasks"}

## Relevant Memory Excerpts
${vectorContext || "No vector memories linked yet"}
`.trim();

  // ── 5. GPT-4.1 briefing ───────────────────────────────────────────────────────
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL || "gpt-4.1";

  const completion = await openai.chat.completions.create({
    model,
    temperature: 0.3,
    max_tokens: 600,
    messages: [
      {
        role: "system",
        content: `You are Engram, a personal AI brain. Generate a concise pre-meeting brief for your user about the entity described below.
Structure your response with these five sections (use Markdown headers):
1. **Relationship Summary** — who they are and how you know them
2. **Last Interaction** — most recent meaningful contact
3. **Current Concerns / Context** — what they care about or are working on right now
4. **Open Commitments** — any pending tasks or promises
5. **Recommended Next Step** — one actionable recommendation

Be specific, factual, and concise. Use only what is in the provided context — do not fabricate details.`,
      },
      {
        role: "user",
        content: contextBlock,
      },
    ],
  });

  const brief = completion.choices[0]?.message?.content?.trim() ?? "";

  return NextResponse.json({
    entityId: entity.id,
    entityName: entity.name,
    entityType: entity.type,
    brief,
    context: {
      interactionCount: recentInteractionRows.length,
      openTaskCount: openTaskRows.length,
      vectorResultCount: vectorChunks.length,
    },
  });
}
