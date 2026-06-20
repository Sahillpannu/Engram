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
  cachedMeetings,
  emailSyncState,
  webhookEvents,
  jobQueue,
  tenants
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

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenantId = getTenantIdFromPayload(user.name, user.email);

  try {
    console.log(`[DELETE_ACCOUNT] Initiating database transaction to teardown user=${user.id}`);

    // Execute deletion using a single transaction to prevent half-deleted states
    await db.transaction(async (tx) => {
      // 1. Messages inside user's conversations
      const userConvs = await tx
        .select({ id: conversations.id })
        .from(conversations)
        .where(eq(conversations.userId, user.id));
      
      const convIds = userConvs.map((c) => c.id);
      if (convIds.length > 0) {
        await tx.delete(messages).where(inArray(messages.conversationId, convIds));
      }

      // 2. Conversations
      await tx.delete(conversations).where(eq(conversations.userId, user.id));

      // 3. Webhook Events
      await tx.delete(webhookEvents).where(eq(webhookEvents.userId, user.id));

      // 4. Job Queue
      await tx.delete(jobQueue).where(eq(jobQueue.userId, user.id));

      // 5. Email Sync States
      await tx.delete(emailSyncState).where(eq(emailSyncState.userId, user.id));

      // 6. Cached Emails
      await tx.delete(cachedEmails).where(eq(cachedEmails.userId, user.id));

      // 7. Cached Calendar Events
      await tx.delete(cachedCalendarEvents).where(eq(cachedCalendarEvents.userId, user.id));

      // 8. Cached Meetings
      await tx.delete(cachedMeetings).where(eq(cachedMeetings.userId, user.id));

      // 9. User Integrations
      await tx.delete(userIntegrations).where(eq(userIntegrations.userId, user.id));

      // 10. Tenants owned by this user
      await tx.delete(tenants).where(eq(tenants.ownerUserId, user.id));

      // 11. Finally, delete the User record
      await tx.delete(users).where(eq(users.id, user.id));
    });

    console.log(`[DELETE_ACCOUNT] Database teardown completed. Wiping Qdrant memories for tenant=${tenantId}`);

    // Call Agent to wipe all memories from Qdrant
    try {
      const agentResponse = await fetch(`${AGENT_URL}/memory/${tenantId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      if (!agentResponse.ok) {
        console.warn(`[DELETE_ACCOUNT] Vector memory wipe warning: ${agentResponse.statusText}`);
      }
    } catch (agentErr) {
      console.error("[DELETE_ACCOUNT] Failed to connect to agent to delete vector memories:", agentErr);
    }

    // Clear session cookies
    const cookieStore = await cookies();
    cookieStore.delete("token");

    return NextResponse.json({ success: true, message: "Account teardown successful" });

  } catch (error: any) {
    console.error("[api/auth/delete-account] Destructive transaction failed:", error);
    return NextResponse.json({ error: error.message || String(error) }, { status: 500 });
  }
}
