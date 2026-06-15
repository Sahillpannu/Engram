# Engram Agent — TypeScript Service

The Engram agent is a TypeScript / Node.js service that provides an AI company brain.
It uses **LangGraph.js** for multi-step agent orchestration, **LiteLLM** as a unified
model gateway, **Qdrant** for vector memory, and **Corsair** to connect to Gmail,
Calendar, Slack, Linear, and Notion.

---

## Architecture

```
Next.js (port 3000)
  └─ /api/agent/chat   ──proxy──▶  Engram Agent (port 8000)
  └─ /api/agent/ingest ──proxy──▶       │
                                         │  LangGraph ReAct loop
                                         │    retriever  →  Qdrant
                                         │    planner    →  LiteLLM (port 4000)
                                         │    executor   →  Corsair tools
                                         │    responder
                                         │
                                   LiteLLM Proxy (port 4000)
                                     ├─ gpt-4o
                                     ├─ claude-sonnet-4-5
                                     └─ gemini-1.5-pro
```

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20+ | [nodejs.org](https://nodejs.org) |
| Python | 3.9+ | for `litellm` pip package |
| Qdrant Cloud | — | [cloud.qdrant.io](https://cloud.qdrant.io) |

---

## Install

```bash
cd agent
npm install
pip install litellm
cp .env.example .env
```

Fill in all values in `.env`:

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | Used for embeddings + GPT-4o via LiteLLM |
| `ANTHROPIC_API_KEY` | Claude via LiteLLM |
| `GEMINI_API_KEY` | Gemini via LiteLLM |
| `LITELLM_MASTER_KEY` | Auth key for the LiteLLM proxy (any string) |
| `LITELLM_PROXY_URL` | `http://localhost:4000` (default) |
| `CORSAIR_API_KEY` | From your Corsair dashboard |
| `CORSAIR_INSTANCE_ID` | From your Corsair dashboard |
| `QDRANT_URL` | Your Qdrant Cloud cluster URL |
| `QDRANT_API_KEY` | Your Qdrant API key |
| `QDRANT_COLLECTION` | `engram_knowledge` (default) |
| `PORT` | `8000` (default) |

---

## Run

**Option A — single script (recommended):**
```bash
bash start.sh
```

**Option B — separate terminals:**
```bash
# Terminal 1
npm run litellm

# Terminal 2 (after LiteLLM is ready)
npm run dev
```

---

## API Reference

### `POST /chat`

Stream a conversation with the agent. Returns Server-Sent Events.

```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What was decided in last week'\''s meetings?",
    "user_id": "test",
    "tenant_id": "test",
    "history": []
  }'
```

**SSE event types:**

| `type` | Description |
|--------|-------------|
| `token` | Streaming LLM token — `{ type, content }` |
| `tool_start` | Tool invocation began — `{ type, tool, input }` |
| `tool_end` | Tool returned — `{ type, tool, output }` |
| `done` | Final answer ready — `{ type, content }` |
| `end` | Stream closed |
| `error` | Unrecoverable error — `{ type, message }` |

---

### `POST /ingest`

Store a document in the company knowledge base.

```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "content": "We decided to ship the mobile app by July 15. Sarah owns design. Budget approved at 12L.",
    "source": "zoom",
    "type": "meeting",
    "metadata": { "people": ["Sarah", "Hitesh"] },
    "tenant_id": "test"
  }'
```

**Response:**
```json
{ "chunks_stored": 1, "collection": "engram_knowledge" }
```

---

### `GET /health`

```bash
curl http://localhost:8000/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "engram-agent",
  "graph": "compiled",
  "qdrant": "connected",
  "litellm": "connected",
  "tools": ["query_knowledge_base", "search_emails", ...]
}
```

---

## File Structure

```
agent/
  src/
    main.ts              ← Hono HTTP server (chat, ingest, health)
    graph.ts             ← LangGraph graph + runAgent helper
    state.ts             ← AgentState type + annotations
    nodes/
      retriever.ts       ← RAG node (Qdrant search)
      planner.ts         ← LLM + tool binding
      executor.ts        ← Parallel tool execution
      responder.ts       ← Final response formatting
    tools/
      memory.ts          ← Qdrant knowledge base search
      gmail.ts           ← Gmail (search, draft, send)
      calendar.ts        ← Google Calendar (events, create, free slots)
      slack.ts           ← Slack (search, post)
      research.ts        ← Exa + Firecrawl web research
      linear.ts          ← Linear issues (create, list)
      notion.ts          ← Notion pages (search, create)
    lib/
      corsair.ts         ← Corsair API fetch helper
      qdrant.ts          ← Qdrant singleton + ensureCollection
      embedder.ts        ← OpenAI text-embedding-3-small
    litellm/
      config.yaml        ← Model routing config
  package.json
  tsconfig.json
  .env.example
  start.sh
  README.md
```

---

## How the Agent Works

1. **Retriever** — semantic search in Qdrant for relevant past context
2. **Planner** — LLM (via LiteLLM) decides which tools to call
3. **Executor** — all tool calls run in parallel; `tenant_id` is auto-injected
4. **Loop** — planner → executor → planner until the LLM stops calling tools
5. **Responder** — formats the final answer (thin, extend here)

The graph has an iteration cap of 10 to prevent infinite loops.
