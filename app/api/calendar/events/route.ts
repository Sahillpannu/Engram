import { NextRequest, NextResponse } from "next/server"
import { corsairTenant } from "@/lib/corsair"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const timeMin = searchParams.get("timeMin") || new Date().toISOString()
    const timeMax = searchParams.get("timeMax") || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

    const tenant = corsairTenant("hitesh")
    const result = await tenant.run("googlecalendar.api.events.getMany", {
      calendarId: "primary",
      timeMin,
      timeMax,
      maxResults: 50,
      singleEvents: true,
      orderBy: "startTime"
    })

    if (!result.success) {
      return NextResponse.json({ error: "Calendar not connected", connectUrl: result.signInLink }, { status: 401 })
    }

    const data = result.data as any
    const items = data?.items || (Array.isArray(data) ? data : []) || []
    return NextResponse.json(items)
  } catch (error: any) {
    console.error("Failed to fetch calendar events:", error)
    return NextResponse.json({ error: error.message || "Failed to fetch calendar events" }, { status: 500 })
  }
}
