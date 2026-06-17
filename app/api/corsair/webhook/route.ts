import { NextRequest, NextResponse } from "next/server"

interface CorsairEvent {
  id: string;
  plugin: string;
  type: string;
  tenantId: string;
  data?: {
    from?: string;
    subject?: string;
    body?: string;
    snippet?: string;
    summary?: string;
    start?: {
      dateTime?: string;
    };
    attendees?: Array<{ email: string }>;
    description?: string;
    title?: string;
    transcript?: string;
    participants?: string[];
    channel?: string;
    text?: string;
    user?: string;
    labelIds?: string[];
  };
}

export async function POST(req: NextRequest) {
  try {
    const event = (await req.json()) as CorsairEvent
    
    console.log("Corsair webhook received:", event.plugin, event.type)

    const content = formatEventContent(event)
    
    if (content) {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/agent/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.text,
          source: event.plugin,
          type: content.type,
          metadata: {
            source_id: event.id,
            people: content.people,
            topic_tags: content.tags,
            tenant_id: event.tenantId,
            labels: (content as any).labels || []
          },
          tenant_id: event.tenantId
        })
      })
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook processing failed:", error)
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 })
  }
}

function formatEventContent(event: CorsairEvent) {
  switch (event.plugin) {
    case "gmail":
      return {
        text: `Email from: ${event.data?.from}\nSubject: ${event.data?.subject}\n\n${event.data?.body || event.data?.snippet}`,
        type: "email",
        people: [event.data?.from],
        tags: ["email", "gmail"],
        labels: event.data?.labelIds || []
      }
    
    case "googlecalendar":
      return {
        text: `Meeting: ${event.data?.summary}\nTime: ${event.data?.start?.dateTime}\nAttendees: ${event.data?.attendees?.map((a) => a.email).join(", ")}\nDescription: ${event.data?.description}`,
        type: "meeting",
        people: event.data?.attendees?.map((a) => a.email) || [],
        tags: ["calendar", "meeting"]
      }
    
    case "fireflies":
      return {
        text: `Meeting transcript: ${event.data?.title}\n\n${event.data?.transcript}`,
        type: "transcript",
        people: event.data?.participants || [],
        tags: ["meeting", "transcript", "fireflies"]
      }
    
    case "slack":
      return {
        text: `Slack message in #${event.data?.channel}: ${event.data?.text}`,
        type: "message",
        people: [event.data?.user],
        tags: ["slack", "message"]
      }
    
    default:
      return null
  }
}
