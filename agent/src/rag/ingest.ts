import { storeMemory } from "./store.js"
import { corsairRun } from "../lib/corsair.js"

// Ingest last N emails
export async function ingestEmails(tenantId: string, maxResults = 100) {
  console.log("[RAG] Ingesting emails...")
  try {
    // Build date filter — last 30 days
    const daysBack = 30;
    const after = new Date();
    after.setDate(after.getDate() - daysBack);
    const yyyy = after.getFullYear();
    const mm = String(after.getMonth() + 1).padStart(2, '0');
    const dd = String(after.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}/${mm}/${dd}`;

    const list = (await corsairRun(tenantId, "gmail.api.messages.list", {
      userId: "me",
      maxResults,
      q: `after:${dateStr}`,  // Gmail search syntax — YYYY/MM/DD
    })) as any;
    
    if (!list || !list.messages) {
      console.log("[RAG] No emails found or list is empty")
      return
    }
    
    for (const msg of list.messages || []) {
      try {
        const detail = (await corsairRun(tenantId, "gmail.api.messages.get", {
          userId: "me",
          id: msg.id,
          format: "full"
        })) as any;
        
        if (!detail) continue;

        const headers = detail.payload?.headers || []
        const subject = headers.find((h: any) => h.name === "Subject")?.value || ""
        const from = headers.find((h: any) => h.name === "From")?.value || ""
        const date = headers.find((h: any) => h.name === "Date")?.value || ""
        const snippet = detail.snippet || ""
        
        const text = `Email from ${from} on ${date}\nSubject: ${subject}\n${snippet}`
        
        let isoDate = new Date().toISOString();
        try {
          if (date) {
            const d = new Date(date);
            if (!isNaN(d.getTime())) {
              isoDate = d.toISOString();
            }
          }
        } catch (_) {}

        await storeMemory(
          text, 
          "email", 
          { 
            id: msg.id, 
            type: "email",
            date: isoDate,
            people: from ? [from] : [],
            subject, 
            from,
            labelIds: detail.labelIds || []
          }, 
          tenantId
        )
      } catch (err: any) {
        console.error(`[RAG] Failed to ingest message ${msg.id}:`, err.message || err)
      }
    }
    console.log(`[RAG] Ingested ${list.messages?.length || 0} emails`)
  } catch (err: any) {
    console.error("[RAG] Ingest emails failed:", err.message || err)
  }
}

// Ingest calendar events
export async function ingestCalendarEvents(tenantId: string) {
  console.log("[RAG] Ingesting calendar events...")
  try {
    const now = new Date()
    const threeMonthsAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    const threeMonthsAhead = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000)
    
    const result = (await corsairRun(tenantId, "googlecalendar.api.events.getMany", {
      calendarId: "primary",
      timeMin: threeMonthsAgo.toISOString(),
      timeMax: threeMonthsAhead.toISOString(),
      maxResults: 100,
      singleEvents: true,
      orderBy: "startTime"
    })) as any;
    
    if (!result || !result.items) {
      console.log("[RAG] No calendar events found")
      return
    }

    for (const event of result.items || []) {
      const startVal = event.start?.dateTime || event.start?.date;
      const text = [
        `Calendar event: ${event.summary}`,
        `Date: ${startVal}`,
        `Location: ${event.location || "N/A"}`,
        `Description: ${event.description || ""}`,
        `Attendees: ${event.attendees?.map((a: any) => a.email).join(", ") || "just me"}`
      ].join("\n")
      
      let isoDate = new Date().toISOString();
      try {
        if (startVal) {
          const d = new Date(startVal);
          if (!isNaN(d.getTime())) {
            isoDate = d.toISOString();
          }
        }
      } catch (_) {}

      const attendeesList = event.attendees?.map((a: any) => a.email).filter(Boolean) || [];

      await storeMemory(
        text, 
        "calendar", 
        {
          id: event.id,
          type: "calendar",
          date: isoDate,
          people: attendeesList,
          summary: event.summary,
          start: startVal
        }, 
        tenantId
      )
    }
    console.log(`[RAG] Ingested ${result.items?.length || 0} calendar events`)
  } catch (err: any) {
    console.error("[RAG] Ingest calendar events failed:", err.message || err)
  }
}

// Ingest a conversation turn
export async function ingestConversation(
  userMessage: string,
  agentResponse: string,
  tenantId: string
) {
  const text = `User: ${userMessage}\nEngram: ${agentResponse}`
  await storeMemory(
    text, 
    "conversation", 
    {
      type: "conversation",
      date: new Date().toISOString(),
      timestamp: new Date().toISOString()
    }, 
    tenantId
  )
}

// Run full initial sync
export async function runFullIngestion(tenantId: string) {
  console.log("[RAG] Starting full ingestion pipeline...")
  await ingestEmails(tenantId, 100)
  await ingestCalendarEvents(tenantId)
  
  try {
    const { ingestPastMeetings } = await import("../ingestion/meetings.js")
    await ingestPastMeetings(tenantId, "", 10)
  } catch (meetingErr: any) {
    console.error("[RAG] Ingest past meetings failed but continuing:", meetingErr.message || meetingErr)
  }
  
  console.log("[RAG] Full ingestion complete")
}
