import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"

export async function GET(req: NextRequest) {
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
      return NextResponse.json(
        { error: "Calendar not connected", connectUrl: result.signInLink },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      events: result.data,
      count: Array.isArray(result.data) ? result.data.length : 0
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
        { error: "Calendar not connected", connectUrl: result.signInLink },
        { status: 401 }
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
