import { QdrantClient } from "@qdrant/js-client-rest";

// ── Domain types ──────────────────────────────────────────────────────────────

export interface ContextChunk {
  content: string;
  source: string;
  type: string;
  date: string;
  people: string[];
  score: number;
}

// ── Singleton client ──────────────────────────────────────────────────────────

export const qdrantClient = new QdrantClient({
  url: process.env.QDRANT_URL!,
  apiKey: process.env.QDRANT_API_KEY,
});

// ── Collection bootstrap ──────────────────────────────────────────────────────

/**
 * Ensures the configured Qdrant collection exists.
 * Creates it with 1536-dim cosine vectors (matching text-embedding-3-small)
 * if it does not already exist. Safe to call on every startup.
 */
export async function ensureCollection(): Promise<void> {
  const collectionName = process.env.QDRANT_COLLECTION!;

  try {
    const { collections } =
      await qdrantClient.getCollections();

    const exists = collections.some((c) => c.name === collectionName);

    if (!exists) {
      await qdrantClient.createCollection(collectionName, {
        vectors: {
          size: 1536,
          distance: "Cosine",
        },
      });
      console.log(
        `[qdrant] Created collection "${collectionName}" (1536-dim, Cosine)`
      );
    } else {
      console.log(`[qdrant] Collection "${collectionName}" is ready`);
    }

    // Always ensure payload indexes exist — required for filtered searches.
    // Called unconditionally so pre-existing collections get the indexes too.
    await ensurePayloadIndex(collectionName, "tenant_id", "keyword");
    await ensurePayloadIndex(collectionName, "source", "keyword");
    await ensurePayloadIndex(collectionName, "category", "keyword");
    // entityIds is an array field added by /internal/extract after entity
    // resolution. Needs a keyword index for the "any of" filter in /api/brief.
    await ensurePayloadIndex(collectionName, "entityIds", "keyword");
    // source_id is written at ingest time and used by /internal/extract to
    // scroll Qdrant points for backfilling entityIds.
    await ensurePayloadIndex(collectionName, "source_id", "keyword");
  } catch (err) {
    console.error("[qdrant] Failed to ensure collection:", err);
    throw err;
  }
}

// ── Payload index bootstrap ───────────────────────────────────────────────────

/**
 * Creates a payload index on `fieldName` if it does not already exist.
 *
 * Qdrant returns HTTP 400 with "already exists" in the message when you try
 * to create a duplicate index, so we catch that specific case and log it as
 * info instead of throwing.
 */
async function ensurePayloadIndex(
  collectionName: string,
  fieldName: string,
  fieldSchema: "keyword" | "integer" | "float" | "bool" | "geo" | "text"
): Promise<void> {
  try {
    await qdrantClient.createPayloadIndex(collectionName, {
      field_name: fieldName,
      field_schema: fieldSchema,
    });
    console.log(`[QDRANT] ${fieldName} index created`);
  } catch (err) {
    // Qdrant raises an error if the index already exists.
    // Treat that as a no-op — everything else re-throws.
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.toLowerCase().includes("already exists") ||
      msg.toLowerCase().includes("conflict")
    ) {
      console.log(`[QDRANT] ${fieldName} index already exists`);
    } else {
      console.error(`[QDRANT] Failed to create index for "${fieldName}":`, err);
      throw err;
    }
  }
}
