import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { db } from "@/lib/db";
import { cachedMeetings } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { corsairInstance } from "@/lib/corsair";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let payload;
  try {
    payload = await requirePremiumAccess(req);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: message || "Unauthorized" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const tenantId = getTenantIdFromPayload(payload.name, payload.email);

    // Try to get from cache first
    const rows = await db
      .select()
      .from(cachedMeetings)
      .where(
        and(
          eq(cachedMeetings.userId, payload.id),
          eq(cachedMeetings.transcriptId, id)
        )
      )
      .limit(1);

    if (rows.length > 0) {
      const r = rows[0];
      return NextResponse.json({
        success: true,
        meeting: {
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
          transcriptText: r.transcriptText,
          source: r.source,
          syncedAt: r.syncedAt?.toISOString(),
        },
        source: "local_cache",
      });
    }

    // Not in cache - try to fetch directly from Fireflies
    const t = corsairInstance.tenant(tenantId);
    try {
      const transcriptRes = await t.run("fireflies.api.transcripts.get", { transcriptId: id }) as any;
      const summaryRes = await t.run("fireflies.api.transcripts.getSummary", { transcriptId: id }) as any;

      if (transcriptRes?.transcript) {
        const tObj = transcriptRes.transcript;
        const sObj = summaryRes?.transcript?.summary || {};

        return NextResponse.json({
          success: true,
          meeting: {
            id,
            transcriptId: id,
            title: tObj.title || "Untitled Meeting",
            date: tObj.date,
            duration: tObj.duration || 0,
            participants: tObj.participants || [],
            meetingLink: tObj.meeting_link || "",
            summaryOverview: sObj.overview || "",
            actionItems: sObj.action_items || [],
            nextSteps: sObj.next_steps || [],
            transcriptText: tObj.sentences?.map((s: any) => `${s.speaker_name}: ${s.text}`).join("\n"),
            source: "fireflies_direct",
          },
          source: "fireflies_direct",
        });
      }
    } catch {
      // Fall through to not found
    }

    return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  } catch (error) {
    console.error("Meeting detail read failed:", error);
    return NextResponse.json({ error: "Failed to read meeting" }, { status: 500 });
  }
}
