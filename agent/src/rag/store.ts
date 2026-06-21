import { qdrantClient } from "../lib/qdrant.js"
import { embedText, chunkText } from "./embedder.js"
import { randomUUID } from "crypto"
import OpenAI from "openai"

const COLLECTION = process.env.QDRANT_COLLECTION!
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export type MemorySource = "conversation" | "email" | "calendar" | "zoom" | "sheets" | "notion" | "meeting"

export interface MemoryChunk {
  id: string
  content: string
  source: MemorySource
  type: string
  date: string
  people: string[]
  tenant_id: string
  category?: string
  labels?: string[]
  metadata: Record<string, any>
}

export function extractCategory(labelIds: string[]): string {
  if (labelIds.includes("SPAM")) return "spam";
  if (labelIds.includes("TRASH")) return "trash";
  if (labelIds.includes("CATEGORY_PERSONAL")) return "primary";
  if (labelIds.includes("CATEGORY_PROMOTIONS")) return "promotions";
  if (labelIds.includes("CATEGORY_SOCIAL")) return "social";
  if (labelIds.includes("CATEGORY_UPDATES")) return "updates";
  if (labelIds.includes("CATEGORY_FORUMS")) return "forums";
  return "other";
}

// ─── LLM Memory Filter ────────────────────────────────────────────────────────
// Returns true if the content is worth storing in long-term memory.
// Only called for "email" source — conversations/calendar/meetings bypass this.

const JUNK_SENDER_PATTERNS = [
  /noreply/i, /no-reply/i, /donotreply/i, /do-not-reply/i,
  /mailer-daemon/i, /postmaster/i, /notifications?@/i,
  /alerts?@/i, /newsletter/i, /updates?@/i, /support@/i,
  /automated/i, /bounce/i, /marketing/i,
]

function isJunkSender(from: string): boolean {
  return JUNK_SENDER_PATTERNS.some(pattern => pattern.test(from))
}

async function isWorthRemembering(
  text: string,
  metadata: Record<string, any>
): Promise<{ worthy: boolean; reason: string }> {
  const from = metadata.from || ""
  const category = metadata.category || ""
  const labelIds: string[] = metadata.labelIds || metadata.labels || []

  // Fast-path rejections — no LLM call needed
  if (labelIds.includes("SPAM")) return { worthy: false, reason: "spam label" }
  if (labelIds.includes("TRASH")) return { worthy: false, reason: "trash label" }
  if (category === "spam") return { worthy: false, reason: "spam category" }
  if (isJunkSender(from)) return { worthy: false, reason: `junk sender: ${from}` }

  // Promotions — only store if user replied to it (sent label present)
  if (category === "promotions" && !labelIds.includes("SENT")) {
    return { worthy: false, reason: "promotional email not replied to" }
  }

  // LLM check for borderline cases
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      max_tokens: 10,
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `You are a memory filter for a personal AI assistant. 
Decide if an email is worth storing in long-term memory.

Store emails that are:
- From real people (colleagues, clients, friends, family)
- Contain decisions, action items, or important information
- Emails the user sent or replied to
- Project updates, meeting confirmations, or work communications

DO NOT store:
- OTPs, verification codes, password resets
- Marketing emails, newsletters, promotions
- Automated notifications (GitHub, Vercel, bank alerts, order confirmations)
- Unsubscribe confirmations
- Social media notifications

Reply with only: YES or NO`
        },
        {
          role: "user",
          content: `From: ${from}
${text.slice(0, 500)}`
        }
      ]
    })

    const answer = response.choices[0]?.message?.content?.trim().toUpperCase()
    const worthy = answer === "YES"
    return { worthy, reason: worthy ? "llm approved" : "llm rejected" }
  } catch (err) {
    // If LLM fails, default to storing it (don't lose data)
    console.warn("[MemoryFilter] LLM check failed, defaulting to store:", err)
    return { worthy: true, reason: "llm error - defaulted to store" }
  }
}

// ─── storeMemory ─────────────────────────────────────────────────────────────

export async function storeMemory(
  text: string,
  source: MemorySource,
  metadata: Record<string, any>,
  tenantId: string
): Promise<void> {
  const labels = metadata.labels || metadata.labelIds || [];
  const category = metadata.category || extractCategory(labels);

  // Apply LLM filter only for emails
  if (source === "email") {
    const { worthy, reason } = await isWorthRemembering(text, { ...metadata, category })
    if (!worthy) {
      console.log(`[MemoryFilter] Skipped email from ${metadata.from || "unknown"} — ${reason}`)
      return
    }
    console.log(`[MemoryFilter] Approved email from ${metadata.from || "unknown"} — ${reason}`)
  }

  const chunks = chunkText(text)

  const points = await Promise.all(
    chunks.map(async (chunk) => ({
      id: randomUUID(),
      vector: await embedText(chunk),
      payload: {
        content: chunk,
        source,
        type: metadata.type || source,
        date: metadata.date || new Date().toISOString(),
        people: metadata.people || [],
        tenant_id: tenantId,
        category,
        labels,
        // source_id is stored at write time so the /internal/extract route can
        // scroll Qdrant by this field to backfill entityIds after extraction.
        source_id: metadata.id || metadata.source_id || metadata.transcriptId || null,
        // entityIds is intentionally absent here — it is backfilled by /internal/extract
        // after entity resolution completes. Storing an empty array now would cause
        // Qdrant's keyword filter to never match before the first extraction run.
        metadata: {
          ...metadata,
          category,
          labels
        }
      }
    }))
  )

  await qdrantClient.upsert(COLLECTION, { points })
  console.log(`[RAG] Stored ${points.length} chunks from ${source} for tenant ${tenantId}`)

  // Trigger entity extraction asynchronously — do not await so we don't block
  // the caller. Uses a retry loop (3 attempts, exponential backoff) so transient
  // failures during a restart or rate-limit window are automatically recovered.
  triggerExtraction({
    tenantId,
    source,
    metadata,
    rawContent: text,
    qdrantPointId: points[0]?.id ?? null,
  }).catch((err) =>
    console.error("[RAG] triggerExtraction failed after all retries:", err)
  )
}

// ─── searchMemory ─────────────────────────────────────────────────────────────

export async function searchMemory(
  query: string,
  tenantId: string,
  source?: MemorySource,
  limit = 5,
  category?: string,
  excludeCategories?: string[]
): Promise<MemoryChunk[]> {
  const vector = await embedText(query)

  const filter: any = {
    must: [{ key: "tenant_id", match: { value: tenantId } }]
  }

  if (source) {
    filter.must.push({ key: "source", match: { value: source } })
  }

  if (category) {
    filter.must.push({ key: "category", match: { value: category } })
  }

  if (excludeCategories && excludeCategories.length > 0) {
    if (!filter.must_not) filter.must_not = []
    for (const cat of excludeCategories) {
      filter.must_not.push({ key: "category", match: { value: cat } })
    }
  }

  const results = await qdrantClient.search(COLLECTION, {
    vector,
    limit,
    filter,
    with_payload: true
  })

  return results.map(r => ({
    id: String(r.id),
    content: String(r.payload?.content ?? ""),
    source: r.payload?.source as MemorySource,
    type: String(r.payload?.type ?? ""),
    date: String(r.payload?.date ?? ""),
    people: Array.isArray(r.payload?.people) ? (r.payload.people as any[]).map(String) : [],
    tenant_id: String(r.payload?.tenant_id ?? ""),
    category: r.payload?.category ? String(r.payload.category) : undefined,
    labels: Array.isArray(r.payload?.labels) ? (r.payload.labels as any[]).map(String) : undefined,
    metadata: (r.payload?.metadata as Record<string, any>) || {}
  }))
}

// ─── triggerExtraction ────────────────────────────────────────────────────────
// Calls POST /internal/extract with up to 3 attempts and exponential backoff.
// Runs fire-and-forget from storeMemory — must not throw to the caller.

async function triggerExtraction(opts: {
  tenantId: string
  source: string
  metadata: Record<string, any>
  rawContent: string
  qdrantPointId: string | null
}): Promise<void> {
  const { tenantId, source, metadata, rawContent, qdrantPointId } = opts

  // Resolve userId from tenantId — required by the extract route.
  // Lazy-imported to avoid a circular dependency with the agent db module.
  let userId: string | null = null
  try {
    const { db } = await import("../../lib/db.js")
    const { users } = await import("../../lib/schema.js")
    const { eq } = await import("drizzle-orm")
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.corsairTenantId, tenantId))
      .limit(1)
    userId = user?.id ?? null
  } catch (err) {
    console.error("[RAG] triggerExtraction: failed to resolve userId from tenantId:", err)
    return
  }

  if (!userId) {
    console.log(`[RAG] triggerExtraction: no user found for tenantId=${tenantId} — skipping extraction`)
    return
  }

  // Map internal memory source types to the enum accepted by /internal/extract.
  const sourceMap: Record<string, string> = {
    email: "gmail",
    calendar: "calendar",
    meeting: source === "zoom" ? "zoom" : "fireflies",
    zoom: "zoom",
    fireflies: "fireflies",
  }
  const mappedSource = sourceMap[source] || source

  const validSources = ["gmail", "calendar", "zoom", "fireflies"]
  if (!validSources.includes(mappedSource)) {
    // Conversations and other internal sources are not extractable.
    return
  }

  const sourceId =
    metadata.id || metadata.source_id || metadata.transcriptId || null
  if (!sourceId) {
    console.log(`[RAG] triggerExtraction: no sourceId in metadata — skipping extraction`)
    return
  }

  // Pre-insert the interaction row with status "pending" to guarantee visibility
  // in the event of downstream or OpenAI terminal failures.
  try {
    const { db } = await import("../../lib/db.js")
    const { interactions } = await import("../../lib/schema.js")
    const { and, eq } = await import("drizzle-orm")

    const existing = await db.query.interactions.findFirst({
      where: and(
        eq(interactions.userId, userId),
        eq(interactions.source, mappedSource as any),
        eq(interactions.sourceId, sourceId)
      ),
    });

    if (existing) {
      if (existing.extractionStatus === "processed") {
        console.log(`[RAG] triggerExtraction: sourceId=${sourceId} already processed.`);
        return;
      }
    } else {
      await db
        .insert(interactions)
        .values({
          userId,
          source: mappedSource as any,
          sourceId,
          occurredAt: new Date(metadata.date || new Date()),
          rawContent,
          qdrantPointId,
          extractionStatus: "pending",
        })
        .onConflictDoNothing();
      console.log(`[RAG] triggerExtraction: pre-inserted interaction row as pending for sourceId=${sourceId}`);
    }
  } catch (err) {
    console.error("[RAG] triggerExtraction: failed to pre-insert pending row:", err);
  }

  const agentBaseUrl = `http://localhost:${process.env.PORT ?? 8000}`
  const secret =
    process.env.INTERNAL_WEBHOOK_SECRET ||
    process.env.CORSAIR_WEBHOOK_SECRET ||
    ""

  const body = JSON.stringify({
    userId,
    tenantId,
    source: mappedSource,
    sourceId,
    occurredAt: metadata.date || new Date().toISOString(),
    rawContent,
    qdrantPointId,
  })

  const MAX_ATTEMPTS = 3
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(`${agentBaseUrl}/internal/extract`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-internal-secret": secret,
        },
        body,
        signal: AbortSignal.timeout(30_000),
      })

      if (res.ok) {
        const result = await res.json() as { duplicate?: boolean; entityIds?: string[] }
        if (!result.duplicate) {
          console.log(
            `[RAG] Extraction succeeded for sourceId=${sourceId} entities=${result.entityIds?.length ?? 0}`
          )
        }
        return
      }

      const errText = await res.text()
      throw new Error(`HTTP ${res.status}: ${errText}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      if (attempt < MAX_ATTEMPTS) {
        const backoffMs = 1000 * Math.pow(2, attempt - 1)
        console.warn(
          `[RAG] triggerExtraction attempt ${attempt}/${MAX_ATTEMPTS} failed (${msg}), retrying in ${backoffMs}ms...`
        )
        await new Promise((r) => setTimeout(r, backoffMs))
      } else {
        // Mark status as failed in the DB on terminal failure
        try {
          const { db } = await import("../../lib/db.js")
          const { interactions } = await import("../../lib/schema.js")
          const { and, eq } = await import("drizzle-orm")
          await db
            .update(interactions)
            .set({ extractionStatus: "failed" })
            .where(
              and(
                eq(interactions.userId, userId),
                eq(interactions.sourceId, sourceId)
              )
            );
          console.log(`[RAG] Marked sourceId=${sourceId} as failed in DB after all attempts failed.`);
        } catch (dbErr) {
          console.error("[RAG] Failed to set status to failed in triggerExtraction catch block:", dbErr);
        }

        throw new Error(`All ${MAX_ATTEMPTS} extraction attempts failed: ${msg}`)
      }
    }
  }
}

