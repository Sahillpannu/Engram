import cron from "node-cron";
import OpenAI from "openai";
import { corsairRun } from "../lib/corsair.js";
import { searchMemory } from "../rag/store.js";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface DailySummary {
  generatedAt: string;
  emailsToReply: number;
  meetingsToday: number;
  yesterdaySummary: string;
  motivationalQuote: string;
  raw: string;
}

// Store latest summary per tenant in memory.
export const dailySummaries: Record<string, DailySummary> = {};

export async function generateDailySummary(tenantId: string): Promise<DailySummary | null> {
  console.log(`[DailySummary] Generating for tenant=${tenantId}`);

  try {
    const emailList = await corsairRun(tenantId, "gmail.api.messages.list", {
      userId: "me",
      maxResults: 50,
      q: "category:primary is:unread",
    }) as { messages?: unknown[] };
    const emailsToReply = emailList?.messages?.length ?? 0;

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const calResult = await corsairRun(tenantId, "googlecalendar.api.events.getMany", {
      calendarId: "primary",
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      maxResults: 20,
      singleEvents: true,
      orderBy: "startTime",
    }) as { items?: Array<{ summary?: string }> };
    const meetingsToday = calResult?.items?.length ?? 0;
    const meetingTitles = calResult?.items
      ?.map((event) => event.summary)
      .filter(Boolean) ?? [];

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

    const memories = await searchMemory(
      `what happened yesterday ${yesterdayStr} emails meetings conversations`,
      tenantId,
      undefined,
      10
    );
    const memoryContext = memories.map((memory) => memory.content).join("\n\n");

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      max_tokens: 500,
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content: `You are Engram AI, a personal AI brain assistant. Generate a warm,
concise daily brief. Be specific, actionable, and encouraging. Use emoji sparingly.
Always end with a SHORT motivational quote (under 15 words) from a real person.
Respond ONLY with valid JSON matching this exact shape:
{
  "yesterdaySummary": "2-3 sentences about what happened yesterday based on memory",
  "todayFocus": "1-2 sentences about what to focus on today",
  "motivationalQuote": "quote text - Author Name",
  "raw": "full formatted brief as markdown"
}`,
        },
        {
          role: "user",
          content: `Generate my daily brief for today.

Unread emails needing reply: ${emailsToReply}
Meetings today: ${meetingsToday} ${meetingTitles.length ? `(${meetingTitles.join(", ")})` : ""}

Yesterday's memory context:
${memoryContext || "No specific memories found for yesterday."}

Today's date: ${new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "Asia/Kolkata",
          })}`,
        },
      ],
    });

    const text = response.choices[0]?.message?.content?.trim() ?? "{}";
    let parsed: {
      yesterdaySummary?: string;
      motivationalQuote?: string;
      raw?: string;
    };

    try {
      parsed = JSON.parse(text.replace(/```json|```/g, "").trim()) as typeof parsed;
    } catch {
      parsed = {
        yesterdaySummary: "Could not parse summary",
        motivationalQuote: "Keep going.",
        raw: text,
      };
    }

    dailySummaries[tenantId] = {
      generatedAt: new Date().toISOString(),
      emailsToReply,
      meetingsToday,
      yesterdaySummary: parsed.yesterdaySummary || "",
      motivationalQuote: parsed.motivationalQuote || "Make today count.",
      raw: parsed.raw || text,
    };

    console.log(`[DailySummary] Generated for tenant=${tenantId}: ${emailsToReply} emails, ${meetingsToday} meetings`);
    return dailySummaries[tenantId];
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[DailySummary] Failed for tenant=${tenantId}:`, errMsg);
    return null;
  }
}

// Schedule at 6 AM IST (00:30 UTC) every day.
export function scheduleDailySummary(tenants: string[]) {
  cron.schedule("30 0 * * *", async () => {
    console.log("[DailySummary] Running scheduled job for all tenants");
    for (const tenantId of tenants) {
      await generateDailySummary(tenantId);
    }
  }, { timezone: "UTC" });

  console.log("[DailySummary] Scheduled for 6 AM IST daily");
}
