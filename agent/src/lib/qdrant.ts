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
  } catch (err) {
    console.error("[qdrant] Failed to ensure collection:", err);
    throw err;
  }
}
