import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"
import { requirePremiumAccess } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    await requirePremiumAccess(req)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unauthorized" }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    const dateFrom = searchParams.get("from") || new Date().toISOString()
    const dateTo = searchParams.get("to") || 
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    if (!userId) {
      return NextResponse.json({ error: "userId required" }, { status: 400 })
    }

    const t = corsairInstance.tenant(userId)

    const result = await t.run("googlecalendar.api.events.getMany", {
      maxResults: 50,
      singleEvents: true
    })

    if (!result.success) {
      // Calendar not yet connected — return empty events gracefully so the
      // dashboard doesn't log a console error. The UI shows a connect prompt.
      return NextResponse.json({
        success: true,
        events: [],
        count: 0,
        notConnected: true,
        connectUrl: (result as any).signInLink || null,
      })
    }

    let events: any[] = []
    const data = result.data as any
    if (data) {
      if (Array.isArray(data)) {
        events = data
      } else if (data.items && Array.isArray(data.items)) {
        events = data.items
      } else if (typeof data === "object") {
        if (data.kind === "calendar#events") {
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
  try {
    await requirePremiumAccess(req)
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unauthorized" }, { status: 403 })
  }

  try {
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

    if (!userId || !title || !startTime || !endTime) {
      return NextResponse.json(
        { error: "userId, title, startTime, endTime are required" },
        { status: 400 }
      )
    }

    const t = corsairInstance.tenant(userId)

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
        { error: "Calendar not connected — please connect via Integrations.", connectUrl: (result as any).signInLink },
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
