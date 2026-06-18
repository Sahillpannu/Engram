<div align="center">

<img src="assets/engram-logo.png" alt="Engram AI" width="280"/>

# Engram AI

### Your AI agent is smart but forgetful. Engram gives it a brain.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)]
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)]
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4.1-green?style=flat-square&logo=openai)]
[![Qdrant](https://img.shields.io/badge/Qdrant-Vector_DB-red?style=flat-square)]
[![Corsair](https://img.shields.io/badge/Corsair-OAuth_Integrations-purple?style=flat-square)]

### The AI Brain Operating System

A multi-tenant AI operating system that connects your emails, calendar, meetings, documents, and conversations into a persistent memory layer that can **remember, reason, and take actions on your behalf**.

</div>

---

# The Problem

Today's AI assistants suffer from **digital amnesia**.

They are intelligent, but they don't know:

- What emails you received last week
- What meetings you attended
- What decisions you made
- What projects you're working on
- Who the important people in your life are

Every new conversation starts from zero.

---

# The Solution

Engram creates a **personal AI brain**.

It continuously ingests your digital life, converts information into semantic memory, and allows an AI agent to search, reason over, and act on your behalf.

```
Email
Calendar
Meetings
Conversations
     |
     |
     ↓
Ingestion Pipeline
     |
     ↓
Embeddings
(OpenAI text-embedding-3-small)
     |
     ↓
Qdrant Vector Memory
     |
     ↓
GPT-4.1 Agent + Tools
     |
     ↓
Answers + Actions
```

---

# 🚀 Current Capabilities

## AI Agent

- GPT-4.1 powered reasoning
- Multi-step tool execution
- Tool chaining
- Natural language email and calendar management
- Persistent conversational memory
- Context-aware responses

---

## Google Workspace

### Gmail

- Read emails
- Search inbox
- Retrieve complete email threads
- Draft replies
- Send emails
- Real-time Gmail synchronization using Google Pub/Sub

### Google Calendar

- View upcoming events
- Create meetings
- Update existing events
- Check availability
- Find free time slots

---

## Meeting Intelligence

Engram can process meeting data and create long-term memories from:

- Zoom meetings
- Fireflies transcripts
- AI-generated meeting summaries

---

## Long-Term Memory (RAG)

Every important piece of information becomes searchable memory.

Sources:

- Emails
- Calendar events
- Meeting transcripts
- Conversations

Features:

- OpenAI `text-embedding-3-small`
- Qdrant vector database
- Semantic search
- Metadata filtering
- Tenant-scoped retrieval
- Automatic memory growth

---

# 🔐 Multi-Tenant Architecture

Engram is built as a true SaaS platform.

Every user receives their own isolated:

- AI memory
- Qdrant vectors
- Corsair integrations
- OAuth credentials
- Conversations

```
User Login
     |
     ↓
Neon User Record
     |
     ↓
Tenant Creation
     |
     ↓
Corsair Tenant
     |
     ↓
Qdrant Namespace
     |
     ↓
Isolated AI Brain
```

---

# 🔑 Secure Google OAuth Architecture

Engram uses Corsair's hosted OAuth 2.0 infrastructure.

The application **never stores Google access tokens or refresh tokens.**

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
Tenant Scoped Gmail / Calendar APIs
```

---

# 🧠 Agent Architecture

```
                         User
                          |
                          |
                     Next.js UI
                          |
                          |
                  JWT Authentication
                          |
                          |
                    Neon PostgreSQL
                          |
            +-------------+-------------+
            |                           |
            |                           |
        AI Agent                   Corsair Cloud
            |                           |
            |                           |
        GPT-4.1                  OAuth + Integrations
            |                           |
            |                           |
        Qdrant                    Gmail / Calendar
            |
            |
     Long-Term Memory
```

---

# ⚡ Agent Tools

Engram includes 20+ specialized tools.

## Knowledge

- Query semantic memory
- Search historical conversations
- Retrieve contextual information

## Email

- Search emails
- Read email details
- Draft responses
- Send emails

## Calendar

- Get events
- Create meetings
- Update events
- Check availability
- Find free slots

## Meetings

- Search transcripts
- Analyze discussions
- Extract decisions

## Productivity

- Web search
- Slack search and posting
- Notion search and document creation
- GitHub issue management

---

# 🗄 Database Design

## Neon PostgreSQL

Stores application state.

### users

```
id
email
name
password_hash
corsair_tenant_id
subscription_status
created_at
```

---

### tenants

```
id
owner_user_id
tenant_slug
created_at
```

---

### user_integrations

```
id
user_id
provider
status
created_at
```

---

## Qdrant

Stores:

- Semantic embeddings
- Email memories
- Calendar memories
- Meeting transcripts
- AI conversations

Every vector is filtered by:

```
tenant_id
```

ensuring zero cross-user data leakage.

---

# 📡 Real-Time Gmail Pipeline

Engram receives new email events instantly.

```
New Email
    |
    ↓
Google Gmail API
    |
    ↓
Google Pub/Sub
    |
    ↓
Railway Webhook Endpoint
    |
    ↓
Engram Agent
    |
    ↓
Processing Pipeline
    |
    ↓
Qdrant Memory
```

---

# 🏗 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React, TailwindCSS |
| Backend | Node.js, TypeScript |
| AI Agent | GPT-4.1 |
| Embeddings | OpenAI text-embedding-3-small |
| Memory | Qdrant Cloud |
| Integrations | Corsair Cloud |
| Database | Neon PostgreSQL |
| ORM | Drizzle |
| Authentication | JWT + Google Sign In |
| Deployment | Vercel + Railway |
| Meetings | Zoom + Fireflies |

---

# 🧪 Running Locally

## Requirements

- Node.js 20+
- pnpm
- OpenAI API Key
- Qdrant account
- Corsair account
- Neon database
- Google Cloud Project

---

## Clone Repository

```bash
git clone https://github.com/yourusername/engram-ai.git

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
NEXT_PUBLIC_APP_URL=
JWT_SECRET=

DATABASE_URL=

CORSAIR_API_KEY=
CORSAIR_INSTANCE_ID=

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

PORT=8000
```

---

## Start Development

Terminal 1:

```bash
pnpm dev
```

Terminal 2:

```bash
cd agent

pnpm run dev
```

---

Visit:

```
http://localhost:3000
```

Create an account, connect Google Workspace, and your AI brain will start growing.

---

# 🌎 Deployment Architecture

Production setup:

```
                Users
                  |
                  |
              Vercel
          Next.js Frontend
                  |
                  |
              Railway
              AI Agent
                  |
       +----------+-----------+
       |                      |
    OpenAI                 Qdrant
       |
   GPT-4.1

Corsair Cloud
       |
 Gmail / Calendar
```

---

# 🛣 Roadmap

## Short Term

- [ ] Memory search UI
- [ ] Push notifications
- [ ] Mobile responsiveness
- [ ] Better onboarding flow
- [ ] Automatic Gmail watch renewal

---

## Long Term

- [ ] Hybrid search (Vector + BM25 + RRF)
- [ ] Knowledge graph memory
- [ ] Autonomous daily memory consolidation
- [ ] Slack deep memory ingestion
- [ ] Notion knowledge ingestion
- [ ] Mobile application

---

# Comparison

## Engram vs Traditional AI Chatbots

| Capability | Engram | ChatGPT |
|---|---|---|
| Persistent memory | ✅ | Limited |
| Gmail access | ✅ | ❌ |
| Calendar actions | ✅ | ❌ |
| Multi-user SaaS | ✅ | ❌ |
| Real-time sync | ✅ | ❌ |
| Own your data | ✅ | ❌ |

---

# Built For

## Corsair Hackathon 2026

Built using:

- Corsair for OAuth and integrations
- OpenAI for reasoning and embeddings
- Qdrant for semantic memory
- Neon for multi-tenant user data
- Vercel for frontend deployment
- Railway for AI agent deployment

---

# Author

## Hitesh Dhayal

Full-stack engineer building the future of personal AI systems.

---

<div align="center">

## Engram AI

### Wake up smarter than when you went to sleep.

</div>