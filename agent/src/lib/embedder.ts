import OpenAI from "openai";

/**
 * Embedder uses the OpenAI API directly (not through the LiteLLM proxy)
 * because the proxy is configured only for chat-completion model routing.
 * Embeddings are billed to the OPENAI_API_KEY directly.
 */
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

const EMBED_MODEL = "text-embedding-3-small";

// ── Single text embedding ─────────────────────────────────────────────────────

/**
 * Embed a single string and return its vector.
 */
export async function embedText(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: EMBED_MODEL,
    input: text,
  });
  return response.data[0].embedding;
}

// ── Batch text embedding ──────────────────────────────────────────────────────

/**
 * Embed multiple strings in a single API call and return all vectors.
 * Preserves input order.
 */
export async function embedBatch(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const response = await openai.embeddings.create({
    model: EMBED_MODEL,
    input: texts,
  });

  // OpenAI returns embeddings in the same order as the input
  return response.data.map((d) => d.embedding);
}
