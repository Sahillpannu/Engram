# 🧠 Engram AI — The AI Brain Operating System

> **Engram AI is a personal and organizational AI operating system that connects your digital world, understands your information, and acts as an intelligent persistent agent.**

Engram combines conversational AI, long-term semantic memory, external application integrations, and a multi-tenant cloud architecture to create an AI that can remember, reason, retrieve knowledge, and take actions on behalf of users.

---

# 🌟 Vision

Current AI assistants are limited to a single chat window with short-term memory.

Engram AI aims to become a **second brain**:

- 🧠 Remembers your knowledge and conversations
- 📧 Understands emails and documents
- 📅 Knows your calendar and meetings
- 📁 Connects to cloud storage
- 🔍 Retrieves relevant context using vector search
- ⚡ Executes actions through external tools
- 🏢 Supports multiple users and organizations

---

# 🏗 System Architecture

```
                                    Engram AI
                                        |
                   ------------------------------------------------
                   |                                              |
             Next.js Frontend                               LangGraph Agent
                   |                                              |
                   |                                              |
           Chat Interface                                 Planner / Executor
                   |                                              |
                   |                                              |
              API Routes                                     Tool Calling
                   |                                              |
                   |                                              |
                   -------------------                     ---------------------
                                     |                     |
                                     |                     |
                              Drizzle ORM              Retrieval Layer
                                     |                     |
                                     |                     |
                              Neon PostgreSQL          Qdrant Vector DB
                                     |                     |
                                     |                     |
          --------------------------------------------------------------
          |              |                |                |
       Users        Conversations       Messages       Tenants
                                                            |
                                                            |
                                                       User Context

                                            Qdrant Stores:
                                             • Embeddings
                                             • Semantic Memory
                                             • Knowledge Chunks

                                                        |
                                                        |
                                                Corsair App SDK
                                                        |
                          --------------------------------------------------
                          |                     |                          |
                       Gmail               Google Drive                Calendar
```

---

# 🧩 Core Components

## 1. Frontend (Next.js)

The frontend provides a ChatGPT-style AI workspace.

### Features

- Conversational AI interface
- Chat history
- User authentication
- Workspace management
- Real-time AI interaction
- Future agent activity visualization

---

# 2. API Layer

The API layer acts as the bridge between the frontend, database, and AI agent.

Responsibilities:

- Handle user requests
- Manage authentication
- Store conversations
- Store messages
- Trigger agent execution
- Return AI responses

---

# 3. LangGraph Agent

The intelligence layer of Engram.

Agent flow:

```
User Prompt
     |
     |
Planner
     |
     |
Retrieve Context
     |
     |
Qdrant Search
     |
     |
Reasoning + LLM
     |
     |
Tool Selection
     |
     |
Corsair Execution
     |
     |
Final Response
```

---

# 4. Neon PostgreSQL — Structured Memory

Engram uses Neon PostgreSQL for structured and relational data.

## Purpose

Stores:

- Users
- Organizations/Tenants
- Chat sessions
- Messages
- Metadata

---

## Database Schema

### users

Stores user identities.

| Column | Type | Description |
|---|---|---|
| id | UUID | Primary identifier |
| email | TEXT | User email |
| password_hash | TEXT | Hashed password |
| name | TEXT | User name |
| auth_provider | TEXT | OAuth/provider type |
| created_at | TIMESTAMP | Account creation |

---

### tenants

Supports multi-user organizations.

| Column | Type | Description |
|---|---|---|
| id | UUID | Tenant ID |
| name | TEXT | Workspace name |
| owner_user_id | UUID | Owner user |
| created_at | TIMESTAMP | Creation time |

---

### conversations

Chat sessions.

| Column | Type | Description |
|---|---|---|
| id | UUID | Conversation ID |
| user_id | UUID | Owner |
| tenant_id | UUID | Workspace |
| title | TEXT | Conversation title |
| created_at | TIMESTAMP | Created date |
| updated_at | TIMESTAMP | Last update |

---

### messages

Individual messages.

| Column | Type | Description |
|---|---|---|
| id | UUID | Message ID |
| conversation_id | UUID | Parent conversation |
| role | TEXT | user / assistant / system |
| content | TEXT | Message content |
| metadata | JSONB | Additional data |
| created_at | TIMESTAMP | Timestamp |

---

# 5. Qdrant — Long-Term Semantic Memory

Engram uses Qdrant as the AI memory layer.

Qdrant stores:

- Document embeddings
- Knowledge chunks
- Semantic memories
- Retrieved context for the agent

---

## Why not store embeddings in PostgreSQL?

Separation of concerns:

```
Neon PostgreSQL
        |
        |
Structured Data
(User, Chats, Metadata)


Qdrant
        |
        |
Vector Data
(Semantic Memory)
```

This architecture allows high-performance similarity search while keeping relational data normalized.

---

# 6. Corsair Integration Layer

Corsair acts as the bridge between Engram and external applications.

```
Engram Agent
       |
       |
Corsair SDK
       |
------------------------------------------------
|                     |                         |
Gmail              Calendar                 Drive
```

Examples:

- Read recent emails
- Summarize meetings
- Search documents
- Access external knowledge
- Execute workflows

---

# 🧠 Memory Architecture

```
                         User Interaction
                                  |
                                  |
                             User Prompt
                                  |
                                  |
                      --------------------------
                      |                        |
                      |                        |
               Short-Term Context       Long-Term Memory
                      |                        |
                      |                        |
             Current Conversation          Qdrant
                      |
                      |
              Neon PostgreSQL
                      |
             Conversations + Messages
```

---

# 🔄 Chat Request Lifecycle

```
1. User sends message
          |
          v
2. API receives request
          |
          v
3. Save user message to Neon
          |
          v
4. LangGraph agent executes
          |
          v
5. Retrieve context from Qdrant
          |
          v
6. Call LLM and tools
          |
          v
7. Generate final response
          |
          v
8. Save AI response to Neon
          |
          v
9. Return response to frontend
```

---

# 🛠 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| AI Agent | LangGraph |
| LLM Providers | OpenAI, Gemini, Groq via LiteLLM |
| Database | Neon PostgreSQL |
| ORM | Drizzle ORM |
| Vector Database | Qdrant Cloud |
| Integrations | Corsair App SDK |
| Authentication | NextAuth (migration in progress) |
| Deployment | Cloud-native |

---

# 📂 Project Structure

```
engram-ai/
│
├── app/                     # Next.js application
│
├── agent/
│   ├── src/
│   │   ├── graph.ts         # LangGraph workflow
│   │   ├── main.ts          # Agent server
│   │   ├── lib/
│   │   │   ├── qdrant.ts    # Vector memory
│   │   │   └── corsair.ts   # External integrations
│   │   └── tools/           # Agent tools
│
├── lib/
│   ├── db.ts                # Drizzle database client
│   └── schema.ts            # Database schema
│
├── drizzle/                 # SQL migrations
│
├── .env.local               # Environment variables
│
└── README.md
```

---

# 🔐 Environment Variables

Example:

```env
# Database
NEON_URL=postgresql://username:password@host/database?sslmode=require

# AI Providers
OPENAI_API_KEY=
GROQ_API_KEY=
GEMINI_API_KEY=

# LiteLLM
LITELLM_PROXY_URL=http://localhost:4000
LITELLM_MASTER_KEY=engram-dev-key

# Qdrant
QDRANT_URL=
QDRANT_API_KEY=
QDRANT_COLLECTION=

# Corsair
CORSAIR_API_KEY=
CORSAIR_INSTANCE_ID=
```

---

# 🚀 Local Development

## Install dependencies

```bash
npm install
```

---

## Start the frontend

```bash
npm run dev
```

---

## Start the AI agent

```bash
cd agent

npm install

npm run dev
```

---

## Run database migrations

Generate migrations:

```bash
npx drizzle-kit generate
```

Apply migrations:

```bash
npx drizzle-kit migrate
```

Open database studio:

```bash
npx drizzle-kit studio
```

---

# 📈 Current Development Status

## Completed

- ✅ Next.js AI interface
- ✅ LangGraph agent server
- ✅ Qdrant vector memory
- ✅ Corsair integrations
- ✅ Neon PostgreSQL setup
- ✅ Drizzle ORM migration
- ✅ Database schema
- ✅ Users, tenants, conversations, messages tables

---

## In Progress

- 🔄 Migrating authentication from in-memory storage to Drizzle
- 🔄 Persisting chat requests and responses
- 🔄 Multi-tenant access control

---

## Planned Features

- Agent activity stream
- Persistent personal memory
- Meeting intelligence
- Automated workflows
- Team collaboration
- Fine-grained permissions
- Knowledge graphs
- Autonomous agents

---

# 🧠 Philosophy

**Engram AI is not a chatbot.**

It is a persistent AI intelligence layer that combines:

- Structured memory (PostgreSQL)
- Semantic memory (Qdrant)
- Reasoning (LLMs + LangGraph)
- Action execution (Corsair)

to create an AI that learns, remembers, and works alongside humans.

---

## Future Architecture Goal

```
                   Human
                     |
                     |
                 Engram AI
                     |
    ------------------------------------------------
    |                     |                       |
 Memory               Reasoning                Action
    |                     |                       |
Neon + Qdrant      LangGraph + LLM          Corsair Tools
```

---

Built with the vision of creating a true **AI Brain Operating System**.