import { qdrantClient } from "../lib/qdrant.js"
import { embedText, chunkText } from "./embedder.js"
import { randomUUID } from "crypto"

const COLLECTION = process.env.QDRANT_COLLECTION!

export type MemorySource = "conversation" | "email" | "calendar" | "zoom" | "sheets" | "notion" | "meeting"

export interface MemoryChunk {
  id: string
  content: string
  source: MemorySource
  type: string
  date: string
  people: string[]
  tenant_id: string
  metadata: Record<string, any>
}

export async function storeMemory(
  text: string,
  source: MemorySource,
  metadata: Record<string, any>,
  tenantId: string
): Promise<void> {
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
        metadata
      }
    }))
  )

  await qdrantClient.upsert(COLLECTION, { points })
  console.log(`[RAG] Stored ${points.length} chunks from ${source} for tenant ${tenantId}`)
}

export async function searchMemory(
  query: string,
  tenantId: string,
  source?: MemorySource,
  limit = 5
): Promise<MemoryChunk[]> {
  const vector = await embedText(query)
  
  const filter: any = {
    must: [{ key: "tenant_id", match: { value: tenantId } }]
  }
  
  if (source) {
    filter.must.push({ key: "source", match: { value: source } })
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
    metadata: (r.payload?.metadata as Record<string, any>) || {}
  }))
}
