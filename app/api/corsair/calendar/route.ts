import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { db } from "@/lib/db";
import { cachedCalendarEvents } from "@/lib/schema";
import { eq, asc } from "drizzle-orm";
import { getLastSyncTime, syncCalendarFromCorsair } from "@/lib/email-cache";
import { corsairRunWithRetry } from "@/lib/retry-fetch";
import { corsairInstance } from "@/lib/corsair";

const CALENDAR_SYNC_COOLDOWN_MS = 60_000;
const CALENDAR_SYNC_WINDOW_DAYS = 90;
const CALENDAR_SYNC_CATEGORY = "calendar:primary";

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
    const now = new Date();

    let rows = await db
      .select()
      .from(cachedCalendarEvents)
      .where(
        eq(cachedCalendarEvents.userId, payload.id)
      )
      .orderBy(asc(cachedCalendarEvents.startTime))
      .limit(50);

    const hasUpcoming = rows.some((r) => !r.startTime || r.startTime >= now);
    const lastSync = await getLastSyncTime(payload.id, CALENDAR_SYNC_CATEGORY);
    const cooldownExpired = !lastSync || Date.now() - lastSync > CALENDAR_SYNC_COOLDOWN_MS;
    const shouldSync = forceSync || rows.length === 0 || !hasUpcoming;
    const canSyncNow = forceSync || cooldownExpired;

    if (shouldSync && canSyncNow) {
      console.log(
        `[Calendar] Foreground sync triggered for ${payload.id} (force=${forceSync}, rows=${rows.length}, hasUpcoming=${hasUpcoming})`
      );
      const synced = await syncCalendarFromCorsair(payload.id, tenantId, {
        calendarId: "primary",
        windowDays: CALENDAR_SYNC_WINDOW_DAYS,
      });

      if (synced === 0) {
        const t = corsairInstance.tenant(tenantId);
        const probe = await t.run("googlecalendar.api.events.getMany", {
          calendarId: "primary",
          timeMin: now.toISOString(),
          timeMax: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          maxResults: 1,
          singleEvents: true,
          orderBy: "startTime",
        });
        if (!probe.success) {
          return NextResponse.json({
            success: true,
            events: [],
            count: 0,
            notConnected: true,
            connectUrl: (probe as { signInLink?: string }).signInLink || null,
          });
        }
      }

      rows = await db
        .select()
        .from(cachedCalendarEvents)
        .where(eq(cachedCalendarEvents.userId, payload.id))
        .orderBy(asc(cachedCalendarEvents.startTime))
        .limit(50);
    } else if (shouldSync) {
      const secondsAgo = lastSync ? Math.round((Date.now() - lastSync) / 1000) : null;
      console.log(
        `[Calendar] Sync skipped by cooldown for ${payload.id} (last sync ${secondsAgo}s ago)`
      );
    }

    const events = rows
      .filter((r) => !r.startTime || r.startTime >= now || forceSync)
      .map((r) => ({
        id: r.corsairEventId,
        summary: r.summary,
        title: r.summary,
        description: r.description,
        start: r.startTime ? { dateTime: r.startTime.toISOString() } : undefined,
        end: r.endTime ? { dateTime: r.endTime.toISOString() } : undefined,
        attendees: r.attendees,
        location: r.location,
      }));

    return NextResponse.json({
      success: true,
      events,
      count: events.length,
      source: "local_cache",
    });
  } catch (error) {
    console.error("Calendar read failed:", error);
    return NextResponse.json({ error: "Failed to read calendar" }, { status: 500 });
  }
}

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
    const { userId, title, description, startTime, endTime, attendees, location } = body;

    if (userId && userId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!title || !startTime || !endTime) {
      return NextResponse.json({ error: "title, startTime, endTime are required" }, { status: 400 });
    }

    const t = corsairInstance.tenant(tenantId);

    const result = await corsairRunWithRetry(() =>
      t.run("googlecalendar.api.events.create", {
        summary: title,
        description: description || "",
        start: { dateTime: startTime, timeZone: "Asia/Kolkata" },
        end: { dateTime: endTime, timeZone: "Asia/Kolkata" },
        attendees: attendees?.map((email: string) => ({ email })) || [],
        location: location || "",
        sendUpdates: "all",
      })
    );

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Calendar not connected — please connect via Integrations.",
          connectUrl: (result as { signInLink?: string }).signInLink,
        },
        { status: 422 }
      );
    }

    await syncCalendarFromCorsair(payload.id, tenantId);

    return NextResponse.json({
      success: true,
      event: result.data,
      message: `Meeting "${title}" created and invites sent`,
    });
  } catch (error) {
    console.error("Calendar booking failed:", error);
    return NextResponse.json({ error: "Failed to book meeting" }, { status: 500 });
  }
}
