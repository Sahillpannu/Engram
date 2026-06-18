import { NextRequest, NextResponse } from "next/server"
import { corsairInstance, getTenantIdFromPayload } from "@/lib/corsair"
import { requirePremiumAccess } from "@/lib/auth"

type GmailDbData = {
  id?: string
  subject?: string
  from?: string
  to?: string
  date?: string
  createdAt?: string
  snippet?: string
  body?: string
  labelIds?: string[]
}

type GmailDbItem = {
  id?: string
  entity_id?: string
  created_at?: string
  labelIds?: string[]
  data?: GmailDbData
}

type GmailHeader = {
  name: string
  value: string
}

type GmailDetailData = {
  snippet?: string
  labelIds?: string[]
  payload?: {
    headers?: GmailHeader[]
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function GET(req: NextRequest) {
  let payload
  try {
    payload = await requirePremiumAccess(req)
  } catch (err: unknown) {
    return NextResponse.json({ error: getErrorMessage(err) || "Unauthorized" }, { status: 403 })
  }

  try {
    const tenantId = getTenantIdFromPayload(payload.name, payload.email)
    const { searchParams } = new URL(req.url)
    const requestedUserId = searchParams.get("userId")
    if (requestedUserId && requestedUserId !== tenantId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    const query = searchParams.get("query") || ""
    const limit = parseInt(searchParams.get("limit") || "50") // bumped from 20

    const t = corsairInstance.tenant(tenantId)
    const dbReadLimit = Math.max(limit, 100)

    // Pre-sync: pull latest 50 emails from Gmail API into Corsair DB
    try {
      await t.run("gmail.api.messages.list", {
        userId: "me",
        maxResults: 50,
        labelIds: ["INBOX"],
        q: "category:primary",
      });
      console.log(`[Gmail] Pre-synced 50 messages for tenant: ${tenantId}`);
    } catch (syncErr: unknown) {
      console.warn(`[Gmail] Pre-sync warning:`, getErrorMessage(syncErr));
    }

    // Search Corsair DB — no orderBy (let Corsair return natural order)
    const result = await t.run("gmail.db.messages.search", {
      data: query ? { snippet: { contains: query } } : {},
      limit: dbReadLimit,
      offset: 0,
    })

    if (!result.success) {
      return NextResponse.json(
        { error: "Gmail not connected", connectUrl: result.signInLink },
        { status: 401 }
      )
    }

    const rawEmails: GmailDbItem[] = Array.isArray(result.data) ? result.data : []
    const filteredRaw = rawEmails.filter((item) => {
      const labels = item.data?.labelIds || item.labelIds || []

      if (labels.includes("CATEGORY_PROMOTIONS")) return false
      if (labels.includes("CATEGORY_SOCIAL")) return false
      if (labels.includes("CATEGORY_UPDATES")) return false
      if (labels.includes("CATEGORY_FORUMS")) return false
      if (labels.includes("SPAM")) return false
      if (labels.includes("TRASH")) return false

      return true
    })

    // Hydrate missing details
    const emails = await Promise.all(
      filteredRaw.map(async (item) => {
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
              const detailData = detail.data as GmailDetailData
              const headers = detailData.payload?.headers || []
              const getHeader = (name: string) =>
                headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || ""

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
      .map((item) => {
        const d = item.data || {}
        const rawDate = d.date || d.createdAt || item.created_at || ""
        let isoDate = new Date().toISOString()
        try {
          const parsed = new Date(rawDate)
          if (!isNaN(parsed.getTime())) isoDate = parsed.toISOString()
        } catch {}

        return {
          id: d.id || item.entity_id || item.id,
          subject: decodeHtmlEntities(d.subject || "(No Subject)"),
          from: d.from || "Unknown Sender",
          to: d.to || "",
          snippet: decodeHtmlEntities(d.snippet || d.body || ""),
          body: decodeHtmlEntities(d.body || d.snippet || ""),
          date: isoDate,
          labelIds: d.labelIds || [],
          category: (d.labelIds || []).includes("CATEGORY_PROMOTIONS") ? "promotions"
            : (d.labelIds || []).includes("CATEGORY_SOCIAL") ? "social"
            : (d.labelIds || []).includes("SPAM") ? "spam"
            : "primary",
        }
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // sort by real date
      .slice(0, limit)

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
