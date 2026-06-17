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
  if (labelIds.includes("CATEGORY_PROMOTIONS")) return "promotions";
  if (labelIds.includes("CATEGORY_SOCIAL")) return "social";
  if (labelIds.includes("CATEGORY_UPDATES")) return "updates";
  if (labelIds.includes("CATEGORY_FORUMS")) return "forums";
  if (labelIds.includes("INBOX")) return "primary";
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
