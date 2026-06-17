import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { engramGraph, runAgent } from "./graph.js";
import { ensureCollection, qdrantClient } from "./lib/qdrant.js";
import { embedBatch } from "./lib/embedder.js";
import { handleWebhook } from "./webhook-handler.js";
import { ingestConversation, runFullIngestion } from "./rag/ingest.js";
import { extractCategory } from "./rag/store.js";
import { localCorsair } from "./lib/corsair.js";
import { processWebhook } from "corsair";

const app = new Hono();
const PORT = Number(process.env.PORT ?? 8000);
const QDRANT_COLLECTION = process.env.QDRANT_COLLECTION!;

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

  console.log(`[CHAT API] Received message from tenant=${tenant_id}: "${message.slice(0, 80)}"`);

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

        let finalResponse = "";

        for await (const event of generator) {
          const eventName = event.event as string | undefined;

          if (eventName === "on_chat_model_stream") {
            const chunk = (event.data as Record<string, unknown>)?.chunk;
            const content =
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (chunk as any)?.content ?? "";
            if (content) {
              finalResponse += content;
              controller.enqueue(
                encode({ type: "token", content })
              );
            }
          } else if (eventName === "on_tool_start") {
            console.log(`[AGENT] Tool starting: ${event.name}`);
            controller.enqueue(
              encode({
                type: "tool_start",
                tool: event.name,
                input: (event.data as Record<string, unknown>)?.input,
              })
            );
          } else if (eventName === "on_tool_end") {
            console.log(`[AGENT] Tool completed: ${event.name}`);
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
            if (output?.final_response) {
              finalResponse = String(output.final_response);
            }
            controller.enqueue(
              encode({
                type: "done",
                content: finalResponse,
              })
            );
          }
        }

        console.log(`[AGENT] Completed successfully for tenant=${tenant_id}`);
        try {
          await ingestConversation(message, finalResponse, tenant_id);
        } catch (ingestErr) {
          console.error("[RAG] Auto-ingest conversation failed:", ingestErr);
        }
        controller.enqueue(encode({ type: "end" }));
        controller.close();
      } catch (err) {
        const errMsg =
          err instanceof Error ? err.message : "Unknown error";
        console.error("[/chat] Stream error:", err);
        controller.enqueue(encode({ type: "error", message: errMsg }));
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

// ── POST /chat/sync ───────────────────────────────────────────────────────────
// Non-streaming version: awaits the full agent response and returns JSON.
// Used by the Next.js dashboard frontend.

app.post("/chat/sync", async (c) => {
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
      { error: "Missing required fields: message, user_id, tenant_id" },
      400
    );
  }

  const safeHistory = Array.isArray(history) ? history : [];

  console.log(`[CHAT API] Received message from tenant=${tenant_id}: "${message.slice(0, 80)}"`);
  console.log(`[AGENT] Starting execution`);

  try {
    const generator = runAgent({
      message,
      user_id,
      tenant_id,
      history: safeHistory,
    });

    let finalResponse = "";
    const toolsUsed: string[] = [];

    for await (const event of generator) {
      const eventName = event.event as string | undefined;

      if (eventName === "on_tool_start") {
        const toolName = String(event.name ?? "");
        toolsUsed.push(toolName);
        console.log(`[AGENT] Tool: ${toolName}`);
      } else if (
        eventName === "on_chain_end" &&
        event.name === "responder"
      ) {
        const output = (event.data as Record<string, unknown>)
          ?.output as Record<string, unknown> | undefined;
        finalResponse = String(output?.final_response ?? "");
      } else if (eventName === "on_chat_model_stream") {
        // Accumulate streaming tokens as fallback
        const chunk = (event.data as Record<string, unknown>)?.chunk;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tokenContent = (chunk as any)?.content ?? "";
        if (tokenContent && !finalResponse) {
          finalResponse += tokenContent;
        }
      }
    }

    console.log(`[AGENT] Completed successfully — ${finalResponse.length} chars`);
    try {
      await ingestConversation(message, finalResponse, tenant_id);
    } catch (ingestErr) {
      console.error("[RAG] Auto-ingest conversation failed:", ingestErr);
    }

    return c.json({
      response: finalResponse,
      sources: toolsUsed,
      thoughts: [],
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[/chat/sync] Agent execution failed:", err);
    return c.json(
      {
        error: "Agent execution failed",
        detail: errMsg,
        response: `I encountered an error processing your request: ${errMsg}`,
        sources: [],
        thoughts: [],
      },
      500
    );
  }
});

// ── POST /rag/sync ────────────────────────────────────────────────────────────

app.post("/rag/sync", async (c) => {
  const body = await c.req.json().catch(() => null);
  const tenantId = body?.tenantId || "hitesh";
  console.log(`[RAG API] Starting sync for tenant=${tenantId}`);
  try {
    await runFullIngestion(tenantId);
    return c.json({ success: true, message: "Full RAG sync complete" });
  } catch (err: any) {
    return c.json({ success: false, error: err.message || err }, 500);
  }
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

  const labels = (metadata.labels as string[] | undefined) ?? (metadata.labelIds as string[] | undefined) ?? [];
  const category = (metadata.category as string | undefined) ?? extractCategory(labels);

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
      category,
      labels,
      metadata: {
        ...metadata,
        category,
        labels,
      }
    },
  }));

  await qdrantClient.upsert(QDRANT_COLLECTION, { points });

  return c.json({
    chunks_stored: points.length,
    collection: QDRANT_COLLECTION,
  });
});

// ── POST /webhooks ───────────────────────────────────────────────────────────
// Receives Google Pub/Sub push notifications for Gmail events.
// Decodes the base64 Pub/Sub payload, extracts historyId + emailAddress,
// then triggers a gmail.api.messages.list sync to refresh the Corsair DB.

app.post("/webhooks", async (c) => {
  // Read raw body as JSON
  const body = await c.req.json().catch(() => ({})) as Record<string, unknown>;

  // Collect all request headers into a plain object
  const headers: Record<string, string | string[] | undefined> = {};
  c.req.raw.headers.forEach((value, key) => {
    headers[key] = value;
  });

  // Read optional tenantId from query params (no default — should always be passed)
  const tenantId = c.req.query("tenantId") ?? "default";

  console.log(`[WEBHOOK] Incoming webhook — tenantId=${tenantId}, keys=${Object.keys(body).join(",")}`);

  // Detect Google Pub/Sub payloads FIRST — bypass localCorsair entirely
  // Pub/Sub payloads always have a top-level "message" key with a "data" field
  const isPubSub = !!(body as any)?.message?.data;

  if (isPubSub) {
    console.log(`[WEBHOOK] Detected Google Pub/Sub payload — routing directly to handleWebhook`);
    try {
      const result = await handleWebhook(headers, body, { tenantId });
      console.log(`[WEBHOOK] handleWebhook result: ${result.plugin}.${result.action}`);
      const response = c.json(result.response ?? { received: true }, 200);
      if (result.responseHeaders) {
        for (const [k, v] of Object.entries(result.responseHeaders)) {
          response.headers.set(k, String(v));
        }
      }
      return response;
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error("[WEBHOOK] handleWebhook error:", errMsg);
      return c.json({ error: errMsg }, 500);
    }
  }

  // Non-Pub/Sub — try Zoom/Fireflies via localCorsair
  try {
    const localResult = await processWebhook(localCorsair, headers, body, { tenantId });
    if (localResult && localResult.plugin) {
      console.log(`[WEBHOOK] Matched via localCorsair: ${localResult.plugin}.${localResult.action}`);
      const response = c.json(localResult.response ?? { received: true }, 200);
      if (localResult.responseHeaders) {
        for (const [k, v] of Object.entries(localResult.responseHeaders)) {
          response.headers.set(k, String(v));
        }
      }
      return response;
    }
    console.log(`[WEBHOOK] No plugin matched by localCorsair`);
    return c.json({ received: true }, 200);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("[WEBHOOK] Processing error:", errMsg);
    return c.json({ error: errMsg }, 500);
  }
});

// ── GET /health ───────────────────────────────────────────────────────────────

app.get("/health", async (c) => {
  const qdrantStatus = await qdrantClient
    .getCollection(QDRANT_COLLECTION)
    .then(() => "connected")
    .catch(() => "error");

  const llmProvider =
    process.env.OPENAI_API_KEY  ? "openai"  :
    process.env.GROQ_API_KEY    ? "groq"    :
    process.env.GEMINI_API_KEY  ? "gemini"  :
    "none";

  return c.json({
    status: "ok",
    service: "engram-agent",
    graph: "compiled",
    llm: llmProvider,
    qdrant: qdrantStatus,
    tools: [
      "query_knowledge_base",
      "search_emails",
      "get_email_details",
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

const instId = process.env.CORSAIR_INSTANCE_ID;
if (instId && instId.includes("app.corsair.dev")) {
  throw new Error(
    "Invalid CORSAIR_INSTANCE_ID. Use the instance ID, not the dashboard URL."
  );
}

console.log("[CORSAIR]");
console.log(`Instance: ${instId}`);
console.log("Tenant: dynamic per-request (from tenant_id body field)");

await ensureCollection();
console.log(`[engram] Agent ready on port ${PORT}`);

serve({ fetch: app.fetch, port: PORT });
