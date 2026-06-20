import { NextRequest, NextResponse } from "next/server";
import { verifyJwt, extractBearerToken } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import {
  users,
  userIntegrations,
  conversations,
  messages,
  cachedEmails,
  cachedCalendarEvents,
  cachedMeetings
} from "@/lib/schema";
import { eq, inArray } from "drizzle-orm";

const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";

async function getSessionUser(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = extractBearerToken(authHeader);
      return verifyJwt(token);
    }
  } catch {}

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (token) {
      return verifyJwt(token);
    }
  } catch {}

  return null;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log(`[EXPORT] Exporting data for user=${user.id}`);

    // Fetch user details from Neon DB
    const dbUser = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
    const dbIntegrations = await db.select().from(userIntegrations).where(eq(userIntegrations.userId, user.id));
    const dbConversations = await db.select().from(conversations).where(eq(conversations.userId, user.id));

    // Fetch messages inside conversations
    let dbMessages: any[] = [];
    const convIds = dbConversations.map((c) => c.id);
    if (convIds.length > 0) {
      dbMessages = await db.select().from(messages).where(inArray(messages.conversationId, convIds));
    }

    // Fetch cached workspace items
    const dbEmails = await db.select().from(cachedEmails).where(eq(cachedEmails.userId, user.id));
    const dbCalendar = await db.select().from(cachedCalendarEvents).where(eq(cachedCalendarEvents.userId, user.id));
    const dbMeetings = await db.select().from(cachedMeetings).where(eq(cachedMeetings.userId, user.id));

    // Fetch memories from Qdrant vector database via Agent
    let memories: any[] = [];
    try {
      const tenantId = getTenantIdFromPayload(user.name, user.email);
      const agentResponse = await fetch(`${AGENT_URL}/memory/${tenantId}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" }
      });
      if (agentResponse.ok) {
        const agentData = await agentResponse.json();
        memories = agentData.memories || [];
      }
    } catch (agentErr) {
      console.warn("[EXPORT] Failed to fetch memories from agent service:", agentErr);
    }

    // Build unified JSON structure
    const payload = {
      exportDate: new Date().toISOString(),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: dbUser[0]?.createdAt ?? null,
        subscriptionStatus: dbUser[0]?.subscriptionStatus ?? "inactive"
      },
      integrations: dbIntegrations.map((i) => ({ provider: i.provider, connectedAt: i.connectedAt })),
      conversations: dbConversations.map((c) => ({ id: c.id, title: c.title, createdAt: c.createdAt })),
      messages: dbMessages.map((m) => ({ conversationId: m.conversationId, role: m.role, content: m.content, createdAt: m.createdAt })),
      emailsCount: dbEmails.length,
      emails: dbEmails.map((e) => ({ subject: e.subject, from: e.fromAddress, to: e.toAddress, snippet: e.snippet, receivedAt: e.receivedAt })),
      calendarEventsCount: dbCalendar.length,
      calendarEvents: dbCalendar.map((e) => ({ summary: e.summary, startTime: e.startTime, endTime: e.endTime, location: e.location })),
      meetingsCount: dbMeetings.length,
      meetings: dbMeetings.map((m) => ({ title: m.title, date: m.date, duration: m.duration, source: m.source, actionItems: m.actionItems })),
      qdrantMemoriesCount: memories.length,
      qdrantMemories: memories
    };

    return new Response(JSON.stringify(payload, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="engram-data-export.json"`,
        "Cache-Control": "no-store, max-age=0"
      }
    });

  } catch (error: any) {
    console.error("[api/export-data] Failed to compile data export:", error);
    return NextResponse.json({ error: error.message || String(error) }, { status: 500 });
  }
}
