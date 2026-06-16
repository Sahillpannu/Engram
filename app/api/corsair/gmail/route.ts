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
      offset: 0,
      orderBy: {
        createdAt: "desc"
      }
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

    const rawEmails = Array.isArray(result.data) ? result.data : []

    // Hydrate any emails that are missing details
    const emails = await Promise.all(
      rawEmails.map(async (item: any) => {
        const d = item.data || {}
        const messageId = d.id || item.entity_id

        if (messageId && (!d.subject || !d.from)) {
          try {
            const detail = await t.run("gmail.api.messages.get", {
              userId: "me",
              id: messageId,
              format: "full"
            })
            if (detail.success && detail.data) {
              const detailData = detail.data as any
              const headers = detailData.payload?.headers || []
              const getHeader = (name: string) =>
                headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || ""
              
              item.data = {
                ...d,
                subject: getHeader("subject") || "(No Subject)",
                from: getHeader("from") || "Unknown Sender",
                to: getHeader("to") || "",
                snippet: detailData.snippet || "",
                body: detailData.snippet || ""
              }
            }
          } catch (err) {
            console.error(`Failed to hydrate message details for ${messageId}:`, err)
          }
        }
        return item
      })
    )

    // Format them to a clean flat array
    const formattedEmails = emails.map((item: any) => {
      const d = item.data || {}
      return {
        id: d.id || item.entity_id || item.id,
        subject: d.subject || "(No Subject)",
        from: d.from || "Unknown Sender",
        to: d.to || "",
        snippet: d.snippet || d.body || "",
        body: d.body || d.snippet || "",
        date: d.createdAt || item.created_at || new Date().toISOString()
      }
    })

    return NextResponse.json({
      success: true,
      emails: formattedEmails,
      count: formattedEmails.length
    })
  } catch (error) {
    console.error("Gmail read failed:", error)
    return NextResponse.json(
      { error: "Failed to read emails" },
      { status: 500 }
    )
  }
}

