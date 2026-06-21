<div align="center">

<img src="assets/engram-logo.png" alt="Engram AI" width="280"/>

# Engram AI

### *Your AI agent is smart but forgetful. Engram gives it a brain.*

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4.1-green?style=flat-square&logo=openai)](https://openai.com)
[![Qdrant](https://img.shields.io/badge/Qdrant-Vector_DB-red?style=flat-square)](https://qdrant.tech)
[![Corsair](https://img.shields.io/badge/Corsair-OAuth_Integrations-purple?style=flat-square)](https://corsair.dev)

### The AI Brain Operating System

A multi-tenant AI operating system that transforms your emails, meetings, calendar, and conversations into a persistent memory layer that can remember, reason, and take actions on your behalf.

</div>

---

# The Problem

Today's AI assistants are intelligent but suffer from **digital amnesia**.

They don't remember:

- Important emails you received weeks ago
- Decisions made in previous meetings
- Ongoing projects and commitments
- People, companies, and relationships in your life
- Context from previous conversations

Every new chat starts from zero.

---

# The Solution

Engram builds your **personal AI brain**.

It continuously collects information from your digital world, filters valuable knowledge, converts it into long-term memory, and enables an AI agent to reason over it.

```
Gmail
Calendar
Meetings
Conversations
      |
      ↓
Ingestion Pipeline
      |
      ↓
LLM Memory Filter
(GPT-4.1-mini)
      |
      ↓
OpenAI Embeddings
(text-embedding-3-small)
      |
      ↓
Qdrant Vector Memory
      |
      ↓
GPT-4.1 Agent
      |
      ↓
Answers + Actions
```

---

# 🚀 Current Capabilities

## 🤖 AI Agent

- GPT-4.1 powered reasoning
- Multi-step tool execution
- Tool chaining
- Context-aware responses
- Persistent conversational memory
- Natural language productivity assistant

---

## 📧 Gmail Intelligence

Engram can:

- Search your inbox
- Read complete email threads
- Draft intelligent responses
- Send emails directly from the UI
- Understand email context
- Sync new emails in real time using Google Pub/Sub, with automatic watch renewal so push delivery never silently lapses

### Native Gmail Categories

Inbox is organized using Gmail's own category labels, not custom heuristics — so the dashboard always matches what Gmail itself considers each message to be:

- **All** — every inbox message, unfiltered (default view)
- **Updates**, **Social**, **Promotions** — strict matches against Gmail's `CATEGORY_*` labels

### Full Mail Management

- **Drafts** — real Gmail Drafts API integration: create, edit, save, send, and delete drafts directly from the dashboard, not just a local compose box
- **Sent** — synced via Gmail's native `SENT` label
- **Spam / Trash** — fetched live on demand, not persisted to local storage, by design

### Local-First Sync Architecture

To achieve sub-second load times, Engram implements a local-first email caching and background sync pipeline:

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Dashboard
    participant API as Next.js API Route
    participant DB as Postgres Cache
    participant Corsair as Corsair Gmail Service

    User->>API: GET /api/corsair/gmail?category=all
    API->>DB: query cached emails (limit 20)
    DB-->>API: returns 20 emails
    API->>DB: query last sync timestamp
    DB-->>API: returns last sync = 15s ago
    Note over API: cooldown (60s) has NOT expired
    API-->>User: returns cached emails instantly (~50ms)
    
    Note over User, Corsair: When cooldown has expired (e.g. last sync = 5 mins ago):
    User->>API: GET /api/corsair/gmail?category=all
    API->>DB: query last sync timestamp
    DB-->>API: returns last sync = 300s ago
    Note over API: cooldown has expired
    API->>Corsair: syncEmailsFromCorsair(limit, category)
    Corsair-->>API: sync completed
    API->>DB: setLastSyncTime(now)
    API->>DB: query updated cached emails
    DB-->>API: returns emails
    API-->>User: returns fresh emails list
```

---

## 📅 Google Calendar Intelligence

- View upcoming events
- Create meetings
- Update existing events
- Check availability
- Find free time slots
- Manage your schedule using natural language
- Local-first caching with the same cooldown-based sync pattern as Gmail, bounded to a rolling forward window of upcoming events

---

## 🎥 Meeting Intelligence

Engram now has a **full meeting memory pipeline** — the third pillar alongside Gmail and Calendar. Zoom handles scheduling and metadata; Fireflies records and transcribes; both feed into long-term vector memory.

### Architecture

<div align="center">

<img src="assets/meeting-intelligence-architecture.png" alt="Meeting Intelligence Architecture" width="900"/>

*Zoom = meeting metadata & scheduling · Fireflies = bot join, transcript & AI summary · Both → PostgreSQL + Qdrant → Agent RAG*

</div>

### How It Works

```
Google Calendar
       |
       v
Upcoming Events
       |
       +------------------+------------------+
       |                                     |
       v                                     v
   Zoom Plugin                         Fireflies Plugin
       |                                     |
       +-- Meeting Metadata                  +-- Bot Joins Meeting
       +-- Recordings                        +-- Transcript + AI Summary
       +-- Zoom AI Summary (optional)        +-- transcriptionComplete Webhook
       |                                     |
       +------------------+------------------+
                          |
                          v
               ingestMeetingTranscript
                          |
            +-------------+-------------+
            |                           |
            v                           v
     PostgreSQL                  Qdrant
   (cached_meetings)         (source: meeting)
            |                           |
            +-------------+-------------+
                          |
                          v
              Engram Agent
         search_meeting_transcripts
```

### Integrations

| Plugin | Role | Auth |
| --- | --- | --- |
| **Zoom** | Create meetings, invite Fireflies bot via `addRegistrant`, read metadata & recordings | OAuth 2.0 (per-tenant via Corsair) |
| **Fireflies** | Bot joins meetings, generates transcripts & AI summaries | API key (Corsair plugin) |

**Design decision:** Fireflies is the source of truth for transcripts — not Zoom's `getSummary()`. Zoom is used for scheduling; Fireflies for meeting intelligence.

### Capabilities

- **Schedule recorded meetings** — Agent creates Zoom meeting and invites `fred@fireflies.ai` as a registrant
- **Automatic transcript ingestion** — `transcriptionComplete` webhook → fetch transcript → chunk → embed → Qdrant
- **PostgreSQL cache** — `cached_meetings` table for fast dashboard reads (zero-latency Meetings tab)
- **Semantic search** — `search_meeting_transcripts` queries vector memory by topic, date, participants
- **List upcoming meetings** — Combines Zoom + Calendar events with meeting links
- **Real-time dashboard** — Meetings tab shows live data with SSE refresh (no mock data)
- **Action item extraction** — Summaries, action items, and next steps stored in metadata

### End-to-End Flow

1. User asks agent: *"Schedule a recorded product sync tomorrow at 3pm"*
2. Agent creates Zoom meeting via Corsair `zoom.api.meetings.create`
3. Fireflies bot invited via `zoom.api.meetings.addRegistrant({ email: "fred@fireflies.ai" })`
4. Meeting happens — Fireflies bot joins, records, transcribes
5. `transcriptionComplete` webhook fires → `ingestMeetingTranscript(tenantId, transcriptId)`
6. Transcript stored in **Qdrant** (`source: "meeting"`) + **PostgreSQL** (`cached_meetings`)
7. Dashboard Meetings tab updates via SSE
8. User asks: *"What did we decide in last week's product meeting?"* → Agent searches Qdrant and answers

### Key Files

| Component | Path |
| --- | --- |
| Ingestion pipeline | `agent/src/ingestion/meetings.ts` |
| Agent tools | `agent/src/tools/meetings.ts` |
| Webhook hooks | `agent/src/lib/corsair.ts` |
| Meetings API | `app/api/corsair/meetings/route.ts` |
| Dashboard UI | `components/dashboard/ZoomWorkspace.tsx` |
| DB schema | `lib/schema.ts` (`cached_meetings`) |
| Webhook setup | `agent/scripts/setup-fireflies-webhook.ts` |

---

## 🌅 Daily Intelligence

Engram generates a personalized daily brief every morning.

It includes:

- Important unread emails
- Meetings scheduled for today
- Yesterday's progress from memory
- Important updates
- Motivational quote

Daily briefs can also be generated manually anytime.

---

## 🧠 Long-Term Memory

Everything valuable becomes searchable memory.

Sources:

- Emails
- Calendar events
- Meeting transcripts
- Conversations

Features:

- Semantic search
- Vector retrieval
- Metadata filtering
- LLM memory filtering
- Automatic memory growth
- Tenant-isolated memory

---

# 🔧 Agent Tools

Engram currently includes **23 specialized tools**.

## Knowledge Tools

- Query semantic memory
- Search historical context
- Retrieve relevant information

## Gmail Tools

- Search emails
- Get email details
- Draft emails
- Send emails

## Calendar Tools

- Get calendar events
- Create events
- Update events
- Check availability
- Find free slots

## Meeting Tools

- Schedule recorded Zoom meetings (Zoom create + Fireflies bot invite)
- Search meeting transcripts (semantic + cache)
- List upcoming meetings (Zoom + Calendar)
- Analyze discussions, action items, and decisions

## Daily Intelligence Tools

- Generate daily brief
- Generate yesterday progress summary

## Productivity Tools

- Integration actions
- Cross-application workflows
- Agent reasoning tools

---

# 🔐 Secure Google Workspace OAuth

Engram uses **Corsair Hosted OAuth 2.0**.

The application never stores Google access tokens or refresh tokens. Gmail and Calendar are connected as independent OAuth grants, so each can be authorized, revoked, or re-authenticated separately.

Authentication flow:

```
User clicks Connect Google
            |
            ↓
Corsair Hosted OAuth
            |
            ↓
Google Consent Screen
            |
            ↓
Authorization Code Exchange
            |
            ↓
Encrypted Credential Storage
            |
            ↓
Automatic Token Refresh
            |
            ↓
Tenant-scoped Gmail & Calendar APIs
```

---

# 🏢 Multi-Tenant Architecture

Engram is designed as a true SaaS application.

Every user receives isolated:

- Gmail connections
- Calendar data
- AI memory
- Qdrant vectors
- Conversations
- Agent context

```
User Login
     |
     ↓
Neon User Record
     |
     ↓
Corsair Tenant
     |
     ↓
Google Integrations
     |
     ↓
Qdrant Memory Namespace
     |
     ↓
Personal AI Brain
```

---

# 📡 Real-Time Gmail Pipeline

New emails are automatically processed.

```
New Email
    |
    ↓
Gmail API
    |
    ↓
Google Pub/Sub
    |
    ↓
Railway Webhook
    |
    ↓
Email Processing Pipeline
    |
    ↓
LLM Memory Filter
(GPT-4.1-mini)
    |
    ↓
OpenAI Embeddings
    |
    ↓
Qdrant Memory
```

A scheduled background job checks Gmail watch subscriptions every 6 hours and renews any that are missing or expiring within 24 hours, with renewal also triggered immediately on a successful Google OAuth connection — keeping push delivery continuous without manual intervention.

---

# 🧠 Agent Architecture

```
                       User
                        |
                        |
                  Next.js Frontend
                        |
                        |
                JWT Authentication
                        |
                        |
                Neon PostgreSQL
                        |
        +---------------+---------------+
        |                               |
        |                               |
    AI Agent                      Corsair Cloud
        |                               |
        |                               |
    GPT-4.1                     OAuth & Integrations
        |                               |
        |                               |
    Qdrant                   Gmail / Calendar
        |
        |
 Long-Term Memory
```

---

# 🗄 Database Architecture

## Neon PostgreSQL

### users

Stores:

- User ID
- Email
- Name
- Authentication information
- Corsair tenant ID
- Subscription status

---

### tenants

Stores:

- Tenant ownership
- Tenant mapping
- User relationships

---

### user_integrations

Stores:

- Connected services
- Integration status
- User mappings

---

### cached_emails / cached_calendar_events

Local-first caches that power sub-second dashboard reads for Inbox and Calendar:

- Full message/event payload plus extracted metadata (labels, category, start/end time, attendees)
- Backed by a cooldown-tracked sync state per tenant, so repeated reads serve instantly from cache while background syncs stay rate-limited against the Gmail and Calendar APIs

---

### cached_meetings

Local-first meeting transcript cache (mirrors `cached_emails` / `cached_calendar_events`):

- Transcript ID, title, date, duration
- Participants, meeting link
- Summary overview, action items, next steps
- Full transcript text
- Source (`fireflies` | `zoom`)

---

## Qdrant Vector Database

Stores:

- Email memories
- Meeting memories
- Calendar memories
- Conversations

Every memory contains:

```
tenant_id
```

ensuring complete isolation between users.

---

# ⚙️ Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React, Tailwind CSS |
| Backend | Node.js, TypeScript |
| AI Reasoning | OpenAI GPT-4.1 |
| Memory Filtering | GPT-4.1-mini |
| Embeddings | text-embedding-3-small |
| Vector Database | Qdrant Cloud |
| Integrations | Corsair Hosted OAuth |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Authentication | JWT + Google Login |
| Meetings | Zoom + Fireflies |
| Scheduling | node-cron |
| Deployment | Vercel + Railway |

---

# 🛠 Running Locally

## Requirements

- Node.js 20+
- pnpm
- OpenAI API key
- Qdrant account
- Corsair account
- Neon database
- Google Cloud project

---

## Clone Repository

```bash
git clone https://github.com/hiteshdhayal/engram-ai.git

cd engram-ai
```

---

## Install Dependencies

Frontend:

```bash
pnpm install
```

Agent:

```bash
cd agent
pnpm install
```

---

## Environment Variables

### Frontend `.env.local`

```env
DATABASE_URL=

JWT_SECRET=

NEXT_PUBLIC_APP_URL=

CORSAIR_API_KEY=
CORSAIR_INSTANCE_ID=

# Webhook security (production — dev allows unsigned if unset)
CORSAIR_WEBHOOK_SECRET=
INTERNAL_WEBHOOK_SECRET=

NEXT_PUBLIC_AGENT_URL=
```

---

### Agent `.env`

```env
OPENAI_API_KEY=

QDRANT_URL=
QDRANT_API_KEY=

CORSAIR_API_KEY=
CORSAIR_INSTANCE_ID=

FIREFLIES_API_KEY=

# Public URL for Fireflies webhook registration (use ngrok for local dev)
AGENT_PUBLIC_URL=http://localhost:8000

# Set to "true" to enable mock data fallbacks when APIs fail (dev/demo only)
DEMO_MODE=false

PORT=8000
```

Register Fireflies webhooks after starting the agent:

```bash
cd agent
pnpm tsx scripts/setup-fireflies-webhook.ts
```

---

## Start Development

Frontend:

```bash
pnpm dev
```

Agent:

```bash
cd agent
pnpm run dev
```

---

Visit:

```
http://localhost:3000
```

Connect your Google Workspace account and start building your AI brain.

---

# 🌍 Production Architecture

```
                    Users
                      |
                      ↓
                   Vercel
               Next.js Frontend
                      |
                      ↓
                  Railway
                  AI Agent
                      |
          +-----------+-----------+
          |                       |
       OpenAI                  Qdrant
          |
       GPT-4.1


              Corsair Cloud
                     |
              Gmail & Calendar
```

---

# 🛣 Roadmap

## Completed

- ✅ Real multi-user onboarding
- ✅ Secure multi-tenant architecture
- ✅ Billing & subscription support
- ✅ Gmail real-time synchronization
- ✅ Gmail sending from UI
- ✅ Google Calendar integration
- ✅ Daily intelligence generation
- ✅ Long-term vector memory
- ✅ Meeting transcript intelligence (Zoom + Fireflies full pipeline)
- ✅ Meeting memory in Qdrant + PostgreSQL cache
- ✅ Real-time Meetings dashboard (no mock data)
- ✅ Fireflies webhook ingestion (`transcriptionComplete`)
- ✅ Agent tools: `search_meeting_transcripts`, `list_upcoming_meetings`, `schedule_recorded_meeting`
- ✅ Automatic Gmail watch renewal
- ✅ Native Gmail category tabs (All / Updates / Social / Promotions)
- ✅ Full Drafts management via the Gmail Drafts API (create, edit, send, delete)
- ✅ Sent mail sync

## Upcoming

- [ ] Push notifications
- [ ] Mobile responsiveness
- [ ] Better onboarding experience
- [ ] Advanced memory search
- [ ] Knowledge graph memory
- [ ] Hybrid search (Vector + BM25)
- [ ] Mobile application

---

# 🆚 Engram vs Traditional AI Assistants

| Capability | Engram | Traditional AI |
|---|---|---|
| Persistent long-term memory | ✅ | ❌ |
| Gmail access | ✅ | ❌ |
| Calendar management | ✅ | ❌ |
| Meeting intelligence | ✅ | ❌ |
| Daily intelligence | ✅ | ❌ |
| LLM memory filtering | ✅ | ❌ |
| Real-time email sync | ✅ | ❌ |
| Multi-user SaaS | ✅ | ❌ |
| Tenant-isolated memory | ✅ | ❌ |

---

## 🎬 Demo Videos

### Instagram Reels

- **Reel 1:** https://www.instagram.com/reel/DZc5shzJcgr/
- **Reel 2:** https://www.instagram.com/reel/DZiT5xDvIff/

### X (Twitter) Demo Video

- **Demo Video:** https://x.com/hiteshdhayall/status/2067598078614614055

### YC Video

- **YC Video:** [YC style video.mp4](./YC%20style%20video.mp4) (repo root)

---

# 👨‍💻 Author

## Hitesh Dhayal

Full-stack engineer building the future of personal AI systems.

---

<div align="center">

# Engram AI

### Wake up smarter than when you went to sleep.

</div>