import { NextRequest, NextResponse } from "next/server"
import { corsairInstance } from "@/lib/corsair"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    const query = searchParams.get("query") || ""
    const limit = parseInt(searchParams.get("limit") || "20")

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      )
    }

    const t = corsairInstance.tenant(userId)

    const result = await t.run("gmail.db.messages.search", {
      data: query ? { snippet: { contains: query } } : undefined,
      limit,
      offset: 0
    })

    if (!result.success) {
      return NextResponse.json(
        { 
          error: "Gmail not connected", 
          connectUrl: result.signInLink 
        },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      emails: result.data,
      count: Array.isArray(result.data) ? result.data.length : 0
    })
  } catch (error) {
    console.error("Gmail read failed:", error)
    return NextResponse.json(
      { error: "Failed to read emails" },
      { status: 500 }
    )
  }
}
