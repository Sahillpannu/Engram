<div align="center">

<img src="assets/engram-logo.png" alt="Engram AI" width="280" />

# Engram AI

*Your AI agent is smart but forgetful. Engram gives it a brain.*

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4.1-green?style=flat-square&logo=openai)](https://openai.com)
[![Qdrant](https://img.shields.io/badge/Qdrant-Vector_DB-red?style=flat-square)](https://qdrant.tech)
[![Corsair](https://img.shields.io/badge/Corsair-Integrations-purple?style=flat-square)](https://corsair.dev)

**The AI Brain Operating System**

</div>

Engram AI is a personal and organizational AI operating system that connects your digital world, understands your information, and acts as an intelligent persistent agent. It combines conversational AI, long-term semantic memory, external application integrations, and a multi-tenant cloud architecture to create an AI that can remember, reason, retrieve knowledge, and take actions on behalf of users.

---

## 🎯 What is Engram AI?

Engram AI is built on a simple insight: **your AI assistant should know you**. Not just what you typed in the last message — but your emails, your calendar, your meetings, your projects, your decisions, and your preferences — accumulated over time.

Unlike chat-based AI tools that reset every session, Engram maintains a **persistent semantic memory** that grows with every interaction. Every email you read, every meeting you attend, every conversation with the agent — all of it gets chunked, embedded, and stored in a vector database that Engram searches when answering your questions.

### The Core Loop

```
Signal Arrives (email / calendar / message)
        ↓
Engram ingests and embeds it into Qdrant
        ↓
You ask a question
        ↓
Engram searches memory + live APIs
        ↓
Responds with context-aware, action-taking answer
        ↓
Conversation stored back into memory
```

---

## ✨ Features

### 🔌 Integrations
- **Gmail** — Read, search, draft, and send emails via natural language
- **Google Calendar** — View events, create meetings, check availability, update events
- **Slack** — Search messages and post to channels
- **Notion** — Search pages and create new documents
- **GitHub** — Create and list issues
- **Web Search** — Real-time web search for current information

### 🧠 Persistent Memory (RAG Pipeline)
- Automatically ingests emails, calendar events, and conversations into Qdrant
- Semantic search across all your data using OpenAI `text-embedding-3-small`
- Sliding window chunking (500 tokens, 50 overlap) for optimal retrieval
- Tenant-scoped memory — your data never mixes with other users
- Memory grows with every conversation automatically

### 🤖 AI Agent
- Powered by **GPT-4.1** with 18 registered tools
- Multi-step reasoning with tool chaining
- Calendar intent detection for reliable tool routing
- Streaming responses for real-time interaction
- Auto-ingests every conversation turn into long-term memory

### 👥 Multi-Tenant Architecture
- Every user gets their own isolated Corsair tenant
- Tenant auto-provisioned at signup/login
- Per-user encrypted credential storage
- Zero data leakage between users at the platform level

### 🎨 Dashboard UI
- Unified inbox showing real Gmail emails
- Interactive calendar grid with Google Calendar events
- Resizable AI agent panel
- Dark mode, clean design

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Next.js Frontend                      │
│  Dashboard │ Inbox │ Calendar │ Onboarding │ Auth         │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP
┌─────────────────────────▼───────────────────────────────┐
│                   Node.js Agent (port 8000)               │
│                                                           │
│  ┌─────────────┐    ┌──────────────┐    ┌─────────────┐  │
│  │  GPT-4.1    │    │  18 Tools    │    │ RAG Pipeline│  │
│  │  Planner    │───▶│  Executor    │    │  Embedder   │  │
│  └─────────────┘    └──────┬───────┘    └──────┬──────┘  │
└─────────────────────────── │ ──────────────────│─────────┘
                             │                   │
              ┌──────────────▼──────┐    ┌───────▼──────┐
              │   Corsair Cloud      │    │  Qdrant Cloud│
              │                     │    │              │
              │  Gmail API          │    │  121+ vectors│
              │  Google Calendar    │    │  per tenant  │
              │  Slack              │    │  Cosine sim  │
              │  Notion             │    │  1536 dims   │
              │  GitHub             │    └──────────────┘
              │  Multi-tenant DB    │
              └─────────────────────┘
                         │
              ┌──────────▼──────────┐
              │    Google APIs       │
              │  Gmail + Calendar    │
              └─────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React, Tailwind CSS, TypeScript |
| Backend Agent | Node.js, Express, TypeScript, tsx |
| AI Model | OpenAI GPT-4.1 |
| Embeddings | OpenAI text-embedding-3-small (1536 dims) |
| Vector Database | Qdrant Cloud (AWS us-east-2) |
| Integration Platform | Corsair (`@corsair-dev/app`) |
| App Database | Neon PostgreSQL + Drizzle ORM |
| Auth | JWT + bcrypt + Google OAuth |
| Deployment | Vercel (frontend) + Railway (agent) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- OpenAI API key
- Qdrant Cloud account
- Corsair account + instance
- Google Cloud project with Gmail + Calendar APIs enabled
- Neon PostgreSQL database

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/engram-ai
cd engram-ai

# Install frontend dependencies
pnpm install

# Install agent dependencies
cd agent
pnpm install
cd ..
```

### Environment Setup

Create `.env.local` in the root:

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# Auth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
JWT_SECRET=your-jwt-secret

# Database
NEON_URL=postgresql://your-neon-connection-string

# Corsair
CORSAIR_DEV_KEY=your-corsair-dev-key
CORSAIR_INSTANCE_ID=your-corsair-instance-id

# Agent
NEXT_PUBLIC_AGENT_URL=http://localhost:8000
```

Create `agent/.env`:

```env
# OpenAI
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4.1

# Qdrant
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-qdrant-api-key
QDRANT_COLLECTION_ID=your-collection-id

# Corsair
CORSAIR_DEV_KEY=your-corsair-dev-key
CORSAIR_INSTANCE_ID=your-corsair-instance-id

# Fireflies
FIREFLIES_API_KEY=your-fireflies-api-key # Get from app.fireflies.ai -> Settings -> Integrations -> API Access (No Zoom credentials needed, handled by Corsair)

# Agent
PORT=8000
AGENT_URL=http://localhost:8000
```

### Running the App

```bash
# Terminal 1 — Start the Next.js frontend
pnpm dev

# Terminal 2 — Start the AI agent
cd agent
npm run dev

# Terminal 3 — Start ngrok for webhooks (optional)
npx ngrok http 8000
```

Visit `http://localhost:3000` and sign up for an account.

---

## 📖 Usage

### Connecting Your Google Account

1. Sign up at `localhost:3000`
2. You'll be redirected to `/onboarding`
3. Click **"Connect Google Account"**
4. Authorize Gmail + Calendar access
5. Engram automatically syncs your last 20 emails and 100 calendar events into memory
6. You're ready to use Engram

### Example Conversations

**Email Management:**
```
You: "Get my latest emails"
Engram: Fetches live from Gmail, shows subject, sender, preview

You: "What did the Alliance University email say?"
Engram: Searches Qdrant memory, returns full context

You: "Draft a reply saying I'm interested"
Engram: Creates draft in your Gmail

You: "Send it"
Engram: Sends the email via Gmail API
```

**Calendar:**
```
You: "What's on my calendar this week?"
Engram: Shows all events from Google Calendar

You: "Schedule a meeting tomorrow at 3pm for 1 hour called Team Sync"
Engram: Creates event in Google Calendar

You: "Am I free between 2pm and 4pm tomorrow?"
Engram: Checks availability via free/busy API
```

**Memory:**
```
You: "What do you know about me?"
Engram: Searches Qdrant across all sources, synthesizes a profile

You: "What emails have I received about university applications?"
Engram: Semantic search across ingested emails

You: "What did we talk about yesterday?"
Engram: Retrieves conversation history from vector memory
```

---

## 🔧 Agent Tools

The agent has 20 registered tools:

| Tool | Description |
|------|-------------|
| `query_knowledge_base` | Semantic search across all Qdrant memory |
| `search_emails` | Live Gmail search + DB fallback |
| `get_email_details` | Fetch full email by ID |
| `draft_email` | Create Gmail draft |
| `send_email` | Send email via Gmail API |
| `get_calendar_events` | Fetch Google Calendar events |
| `create_calendar_event` | Create new calendar event |
| `get_availability` | Check free/busy slots |
| `update_calendar_event` | Update existing event |
| `find_free_slots` | Find open time slots |
| `search_slack` | Search Slack messages |
| `post_to_slack` | Post to Slack channel |
| `search_web` | Real-time web search |
| `search_notion` | Search Notion pages |
| `create_notion_page` | Create Notion document |
| `save_research_to_notion` | Save research results |
| `create_issue` | Create GitHub issue |
| `list_issues` | List GitHub issues |
| `search_meeting_transcripts` | Search meeting transcripts and summaries in memory |
| `schedule_recorded_meeting` | Schedule Zoom meeting and dispatch Fireflies bot to record it |

---

## 🧠 RAG Pipeline

Engram's memory system works in three stages:

### 1. Ingestion
```typescript
// Emails
ingestEmails(tenantId, maxResults=20)
// → Fetches via Gmail API
// → Extracts subject, from, date, snippet
// → Chunks with 500-token sliding window
// → Embeds with text-embedding-3-small
// → Stores in Qdrant with source="email"

// Calendar
ingestCalendarEvents(tenantId)
// → Fetches 90 days past + future
// → Formats as readable text
// → Stores with source="calendar"

// Conversations (automatic)
ingestConversation(userMessage, agentResponse, tenantId)
// → Runs after every chat response
// → Builds persistent conversation history
```

### 2. Storage
```
Qdrant Collection
├── 121+ vectors (growing)
├── 1536 dimensions (cosine similarity)
├── Payload: { text, source, metadata, tenantId, createdAt }
└── Filtered by tenantId on every query
```

### 3. Retrieval
```typescript
searchMemory(query, tenantId, source?, limit=5)
// → Embeds query
// → Filters by tenantId
// → Returns top-k similar chunks
// → Agent uses as context
```

---

## 🌐 Multi-Tenancy

Every user gets complete data isolation:

```
User Signs Up
      ↓
provisionTenant(name, email) → creates Corsair tenant
      ↓
tenantId = "user_hitesh_gmail_com" (deterministic)
      ↓
All Corsair API calls scoped to their tenant
All Qdrant queries filtered by their tenantId
All credentials encrypted per-tenant
      ↓
Zero data leakage guaranteed
```

---

## 📡 Webhook Architecture

Engram implements a full Google Pub/Sub webhook pipeline:

```
Gmail receives email
      ↓
Google publishes to Pub/Sub topic
      ↓
Push subscription → POST /webhooks?tenantId=xxx
      ↓
Corsair processWebhook() routes and stores
      ↓
gmail.db.messages populated in real-time
```

**Setup:**
- Pub/Sub topic: `projects/engram-ai-499413/topics/engram_AI`
- Push subscription pointing to ngrok/production URL
- Gmail service account (`gmail-api-push@system.gserviceaccount.com`) as Pub/Sub Publisher

> Note: Webhook DB sync supplements the live API approach. The agent uses live Gmail API as primary data source and falls back to DB for historical data.

---

## 🆚 Engram vs GBrain

[GBrain](https://github.com/garrytan/gbrain) by Garry Tan (YC CEO) is the closest comparable project. Here's how Engram differs:

| Feature | Engram AI | GBrain |
|---------|-----------|--------|
| Multi-tenant | ✅ Built-in | ❌ Single user |
| Live API integration | ✅ Real-time | ⚠️ File ingestion |
| Action-taking | ✅ Send emails, create events | ❌ Read-only memory |
| Web UI | ✅ Full dashboard | ❌ CLI only |
| Setup time | ✅ OAuth onboarding | ⚠️ 30min install |
| Model requirement | GPT-4.1 (affordable) | Claude Opus (expensive) |
| Vector DB | Qdrant Cloud | PGLite (local) |
| Integration platform | Corsair (managed) | Custom scripts |

---

## 🗺️ Roadmap

**Post-hackathon:**
- [x] Zoom meeting transcript ingestion
- [ ] Google Sheets data ingestion
- [ ] Hybrid search (vector + BM25 + RRF)
- [ ] Knowledge graph with entity extraction (people, companies, topics)
- [ ] Autonomous nightly memory consolidation
- [ ] Published benchmark results
- [ ] Google OAuth app verification (for public onboarding)
- [ ] Mobile app

---

## 🏆 Built For

**Corsair Hackathon 2026**

Built using:
- [Corsair](https://corsair.dev) — Integration platform powering all Gmail, Calendar, Slack, and Notion connections
- [Qdrant](https://qdrant.tech) — Vector database for persistent semantic memory
- [OpenAI](https://openai.com) — GPT-4.1 for reasoning, text-embedding-3-small for embeddings
- [Neon](https://neon.tech) — Serverless PostgreSQL for user data
- [Vercel](https://vercel.com) — Frontend deployment
- [Railway](https://railway.app) — Agent deployment

---

## 👤 Author

**Hitesh Dhayal**
- Building Daxab — AI-powered healthcare platform for India
- Backend Tech Lead experience in autonomous AI testing platforms
- Full-stack developer with IoT/AgriTech background

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Engram AI** — *Wake up smarter than when you went to sleep.*

[Demo](https://engram-ai.vercel.app) · [GitHub](https://github.com/yourusername/engram-ai) · [Twitter](https://twitter.com/yourusername)

</div>