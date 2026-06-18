import { NextRequest, NextResponse } from "next/server"
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair"
import { requirePremiumAccess } from "@/lib/auth"

export async function GET(req: NextRequest) {
  let payload
  try {
    payload = await requirePremiumAccess(req)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized"
    return NextResponse.json({ error: message || "Unauthorized" }, { status: 403 })
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email)
    const { searchParams } = new URL(req.url)
    const requestedUserId = searchParams.get("userId")
    if (requestedUserId && requestedUserId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const t = corsairInstance.tenant(tenantId)

    const result = await t.run("googlecalendar.api.events.getMany", {
      maxResults: 50,
      singleEvents: true
    })

    if (!result.success) {
      return NextResponse.json({
        success: true,
        events: [],
        count: 0,
        notConnected: true,
        connectUrl: (result as { signInLink?: string }).signInLink || null,
      })
    }

    let events: unknown[] = []
    const data = result.data as Record<string, unknown> | unknown[] | null
    if (data) {
      if (Array.isArray(data)) {
        events = data
      } else if (Array.isArray((data as Record<string, unknown>).items)) {
        events = (data as { items: unknown[] }).items
      } else if (typeof data === "object") {
        if ((data as Record<string, unknown>).kind === "calendar#events") {
          events = []
        } else {
          events = [data]
        }
      }
    }

    return NextResponse.json({
      success: true,
      events,
      count: events.length
    })
  } catch (error) {
    console.error("Calendar read failed:", error)
    return NextResponse.json(
      { error: "Failed to read calendar" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  let payload
  try {
    payload = await requirePremiumAccess(req)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized"
    return NextResponse.json({ error: message || "Unauthorized" }, { status: 403 })
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email)
    const body = await req.json()
    const {
      userId,
      title,
      description,
      startTime,
      endTime,
      attendees,
      location
    } = body

    if (userId && userId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    if (!title || !startTime || !endTime) {
      return NextResponse.json(
        { error: "title, startTime, endTime are required" },
        { status: 400 }
      )
    }

    const t = corsairInstance.tenant(tenantId)

    const result = await t.run("googlecalendar.api.events.create", {
      summary: title,
      description: description || "",
      start: {
        dateTime: startTime,
        timeZone: "Asia/Kolkata"
      },
      end: {
        dateTime: endTime,
        timeZone: "Asia/Kolkata"
      },
      attendees: attendees?.map((email: string) => ({ email })) || [],
      location: location || "",
      sendUpdates: "all"
    })

    if (!result.success) {
      return NextResponse.json(
        { error: "Calendar not connected — please connect via Integrations.", connectUrl: (result as { signInLink?: string }).signInLink },
        { status: 422 }
      )
    }

    return NextResponse.json({
      success: true,
      event: result.data,
      message: `Meeting "${title}" created and invites sent`
    })
  } catch (error) {
    console.error("Calendar booking failed:", error)
    return NextResponse.json(
      { error: "Failed to book meeting" },
      { status: 500 }
    )
  }
}
