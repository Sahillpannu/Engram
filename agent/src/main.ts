import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { engramGraph, runAgent } from "./graph.js";
import { ensureCollection, qdrantClient } from "./lib/qdrant.js";
import { embedBatch } from "./lib/embedder.js";

const app = new Hono();
const PORT = Number(process.env.PORT ?? 8000);
const QDRANT_COLLECTION = process.env.QDRANT_COLLECTION!;
const LITELLM_PROXY_URL = process.env.LITELLM_PROXY_URL ?? "http://localhost:4000";

// ── Middleware ────────────────────────────────────────────────────────────────

// Allow all origins in development
app.use("*", cors({ origin: "*" }));

// ── POST /chat ────────────────────────────────────────────────────────────────

app.post("/chat", async (c) => {
  const body = await c.req.json().catch(() => null);

  if (!body) {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const { message, user_id, tenant_id, history } = body as {
    message?: string;
    user_id?: string;
    tenant_id?: string;
    history?: Array<{ role: string; content: string }>;
  };

  if (!message || !user_id || !tenant_id) {
    return c.json(
      {
        error: "Missing required fields: message, user_id, tenant_id",
      },
      400
    );
  }

  const safeHistory = Array.isArray(history) ? history : [];

  const stream = new ReadableStream({
    async start(controller) {
      const encode = (obj: unknown) =>
        `data: ${JSON.stringify(obj)}\n\n`;

      try {
        const generator = runAgent({
          message,
          user_id,
          tenant_id,
          history: safeHistory,
        });

        for await (const event of generator) {
          const eventName = event.event as string | undefined;

          if (eventName === "on_chat_model_stream") {
            const chunk = (event.data as Record<string, unknown>)?.chunk;
            const content =
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (chunk as any)?.content ?? "";
            if (content) {
              controller.enqueue(
                encode({ type: "token", content })
              );
            }
          } else if (eventName === "on_tool_start") {
            controller.enqueue(
              encode({
                type: "tool_start",
                tool: event.name,
                input: (event.data as Record<string, unknown>)?.input,
              })
            );
          } else if (eventName === "on_tool_end") {
            controller.enqueue(
              encode({
                type: "tool_end",
                tool: event.name,
                output: (event.data as Record<string, unknown>)?.output,
              })
            );
          } else if (
            eventName === "on_chain_end" &&
            event.name === "responder"
          ) {
            const output = (event.data as Record<string, unknown>)?.output as
              | Record<string, unknown>
              | undefined;
            controller.enqueue(
              encode({
                type: "done",
                content: output?.final_response ?? "",
              })
            );
          }
        }

        controller.enqueue(encode({ type: "end" }));
        controller.close();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unknown error";
        console.error("[/chat] Stream error:", err);
        controller.enqueue(encode({ type: "error", message }));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
});

// ── POST /ingest ──────────────────────────────────────────────────────────────

app.post("/ingest", async (c) => {
  const body = await c.req.json().catch(() => null);

  if (!body) {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const {
    content,
    source,
    type,
    metadata = {},
    tenant_id,
  } = body as {
    content?: string;
    source?: string;
    type?: string;
    metadata?: Record<string, unknown>;
    tenant_id?: string;
  };

  if (!content || !source || !type || !tenant_id) {
    return c.json(
      { error: "Missing required fields: content, source, type, tenant_id" },
      400
    );
  }

  // ── Chunk the content ─────────────────────────────────────────────────────
  const WORDS_PER_CHUNK = 400;
  const OVERLAP_WORDS = 50;

  const words = content.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];

  let i = 0;
  while (i < words.length) {
    const slice = words.slice(i, i + WORDS_PER_CHUNK);
    const chunk = slice.join(" ");
    if (slice.length >= 50) {
      chunks.push(chunk);
    }
    i += WORDS_PER_CHUNK - OVERLAP_WORDS;
  }

  if (chunks.length === 0) {
    return c.json({ error: "Content too short to index (< 50 words)" }, 400);
  }

  // ── Embed all chunks ──────────────────────────────────────────────────────
  const embeddings = await embedBatch(chunks);

  // ── Build Qdrant points ───────────────────────────────────────────────────
  const sourceId =
    (metadata.source_id as string | undefined) ?? crypto.randomUUID();

  const points = chunks.map((chunk, i) => ({
    id: crypto.randomUUID(),
    vector: embeddings[i],
    payload: {
      content: chunk,
      source,
      type,
      date: new Date().toISOString(),
      tenant_id,
      chunk_index: i,
      source_id: sourceId,
      people: (metadata.people as string[] | undefined) ?? [],
      topic_tags: (metadata.topic_tags as string[] | undefined) ?? [],
    },
  }));

  await qdrantClient.upsert(QDRANT_COLLECTION, { points });

  return c.json({
    chunks_stored: points.length,
    collection: QDRANT_COLLECTION,
  });
});

// ── GET /health ───────────────────────────────────────────────────────────────

app.get("/health", async (c) => {
  const qdrantStatus = await qdrantClient
    .getCollection(QDRANT_COLLECTION)
    .then(() => "connected")
    .catch(() => "error");

  const litellmStatus = await fetch(`${LITELLM_PROXY_URL}/health`)
    .then((r) => (r.ok ? "connected" : "error"))
    .catch(() => "error");

  return c.json({
    status: "ok",
    service: "engram-agent",
    graph: "compiled",
    qdrant: qdrantStatus,
    litellm: litellmStatus,
    tools: [
      "query_knowledge_base",
      "search_emails",
      "draft_email",
      "send_email",
      "get_events",
      "create_event",
      "find_free_slots",
      "search_slack",
      "post_to_slack",
      "search_web",
      "save_research_to_notion",
      "create_issue",
      "list_issues",
      "search_notion",
      "create_notion_page",
    ],
  });
});

// ── Startup ───────────────────────────────────────────────────────────────────

await ensureCollection();
console.log(`[engram] Agent ready on port ${PORT}`);

serve({ fetch: app.fetch, port: PORT });
