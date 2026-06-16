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

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      )
    }

    const t = corsairInstance.tenant(userId)

    const result = await t.run("gmail.db.messages.search", {
      limit: 1
    })

    const gmailConnected = result.success === true

    const calResult = await t.run("googlecalendar.api.events.getMany", {
      maxResults: 1
    })

    const calendarConnected = calResult.success === true

    return NextResponse.json({
      userId,
      connections: {
        gmail: gmailConnected,
        googlecalendar: calendarConnected
      }
    })
  } catch (error) {
    console.error("Status check failed:", error)
    return NextResponse.json(
      { error: "Status check failed" },
      { status: 500 }
    )
  }
}
