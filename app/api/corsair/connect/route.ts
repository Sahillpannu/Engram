import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"

export async function POST(req: NextRequest) {
  try {
    const { userId, plugins } = await req.json()

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      )
    }

    const t = corsairInstance.tenant(userId)

    const { url, expiresAt } = await t.connectLink.create({
      plugins: plugins || [
        "gmail",
        "googlecalendar",
        "zoom",
        "slack",
        "notion",
        "fireflies"
      ],
      ttlMs: 7 * 24 * 60 * 60 * 1000
    })

    return NextResponse.json({ 
      success: true, 
      connectUrl: url, 
      expiresAt 
    })
  } catch (error) {
    console.error("Failed to create connect link:", error)
    return NextResponse.json(
      { error: "Failed to generate connect link" },
      { status: 500 }
    )
  }
}
