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
    const limit = parseInt(searchParams.get("limit") || "50") // bumped from 20

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 })
    }

    const t = corsairInstance.tenant(userId)

    // Pre-sync: pull latest 50 emails from Gmail API into Corsair DB
    try {
      await t.run("gmail.api.messages.list", {
        userId: "me",
        maxResults: 50,
        labelIds: ["INBOX"],
      });
      console.log(`[Gmail] Pre-synced 50 messages for tenant: ${userId}`);
    } catch (syncErr: any) {
      console.warn(`[Gmail] Pre-sync warning:`, syncErr.message || syncErr);
    }

    // Search Corsair DB — no orderBy (let Corsair return natural order)
    const result = await t.run("gmail.db.messages.search", {
      data: query ? { snippet: { contains: query } } : {},
      limit,
      offset: 0,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: "Gmail not connected", connectUrl: result.signInLink },
        { status: 401 }
      )
    }

    const rawEmails = Array.isArray(result.data) ? result.data : []

    // Hydrate missing details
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
                date: getHeader("date") || "",  // ← grab actual email date header
                snippet: detailData.snippet || "",
                body: detailData.snippet || "",
                labelIds: detailData.labelIds || [],
              }
            }
          } catch (err) {
            console.error(`[Gmail] Failed to hydrate ${messageId}:`, err)
          }
        }
        return item
      })
    )

    // Format + sort by actual email date descending
    const formattedEmails = emails
      .map((item: any) => {
        const d = item.data || {}
        const rawDate = d.date || d.createdAt || item.created_at || ""
        let isoDate = new Date().toISOString()
        try {
          const parsed = new Date(rawDate)
          if (!isNaN(parsed.getTime())) isoDate = parsed.toISOString()
        } catch (_) {}

        return {
          id: d.id || item.entity_id || item.id,
          subject: d.subject || "(No Subject)",
          from: d.from || "Unknown Sender",
          to: d.to || "",
          snippet: d.snippet || d.body || "",
          body: d.body || d.snippet || "",
          date: isoDate,
          labelIds: d.labelIds || [],
          category: (d.labelIds || []).includes("CATEGORY_PROMOTIONS") ? "promotions"
            : (d.labelIds || []).includes("CATEGORY_SOCIAL") ? "social"
            : (d.labelIds || []).includes("SPAM") ? "spam"
            : "primary",
        }
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // sort by real date

    return NextResponse.json({
      success: true,
      emails: formattedEmails,
      count: formattedEmails.length
    })
  } catch (error) {
    console.error("[Gmail] Read failed:", error)
    return NextResponse.json({ error: "Failed to read emails" }, { status: 500 })
  }
}
