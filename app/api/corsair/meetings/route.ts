import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { db } from "@/lib/db";
import { cachedMeetings } from "@/lib/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { corsairInstance } from "@/lib/corsair";

const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";

export async function GET(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: message || "Unauthorized" }, { status: 403 });
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email);
    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");
    if (requestedUserId && requestedUserId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const forceSync = searchParams.get("sync") === "1";
    const upcomingOnly = searchParams.get("upcoming") === "1";
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const conditions = [eq(cachedMeetings.userId, payload.id)];

    if (upcomingOnly) {
      conditions.push(gte(cachedMeetings.date, new Date()));
    }

    const rows = await db
      .select()
      .from(cachedMeetings)
      .where(and(...conditions))
      .orderBy(desc(cachedMeetings.date))
      .limit(limit);

    // If no meetings cached or force sync, trigger async sync
    if ((rows.length === 0 || forceSync) && !upcomingOnly) {
      // Trigger async sync via agent
      fetch(`${AGENT_URL}/rag/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, userId: payload.id }),
      }).catch(console.error);

      // Check if Fireflies is connected
      if (rows.length === 0) {
        const t = corsairInstance.tenant(tenantId);
        try {
          const probe = await t.run("fireflies.db.transcripts.list", { limit: 1 });
          if (!probe.success) {
            return NextResponse.json({
              success: true,
              meetings: [],
              count: 0,
              notConnected: true,
              connectUrl: (probe as { signInLink?: string }).signInLink || null,
              message: "Fireflies not connected. Please connect Zoom and Fireflies to see recorded meetings.",
            });
          }
        } catch {
          // Probe failed, likely not connected
          return NextResponse.json({
            success: true,
            meetings: [],
            count: 0,
            notConnected: true,
            message: "Fireflies not connected. Please connect Zoom and Fireflies to see recorded meetings.",
          });
        }
      }
    }

    const meetings = rows.map((r) => ({
      id: r.transcriptId,
      transcriptId: r.transcriptId,
      title: r.title,
      date: r.date?.toISOString(),
      duration: r.duration,
      participants: r.participants,
      meetingLink: r.meetingLink,
      summaryOverview: r.summaryOverview,
      actionItems: r.actionItems,
      nextSteps: r.nextSteps,
      source: r.source,
      syncedAt: r.syncedAt?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      meetings,
      count: meetings.length,
      source: "local_cache",
    });
  } catch (error) {
    console.error("Meetings read failed:", error);
    return NextResponse.json({ error: "Failed to read meetings" }, { status: 500 });
  }
}

// POST to trigger sync or create a meeting
export async function POST(req: NextRequest) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: message || "Unauthorized" }, { status: 403 });
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email);
    const body = await req.json();
    const { action, limit = 10 } = body;

    if (action === "sync") {
      // Trigger full sync via agent
      const response = await fetch(`${AGENT_URL}/rag/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId, userId: payload.id }),
      });

      if (!response.ok) {
        throw new Error(`Agent sync failed: ${response.status}`);
      }

      return NextResponse.json({
        success: true,
        message: "Meeting sync triggered. Meetings will appear shortly.",
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Meetings sync failed:", error);
    return NextResponse.json({ error: "Failed to sync meetings" }, { status: 500 });
  }
}
