/**
 * Next.js Route Handler — proxies /api/agent/chat/sync → AGENT_URL/chat/sync
 *
 * Returns a plain JSON response (not SSE) so the dashboard can await it directly.
 * Shape: { response: string, sources: string[], thoughts: any[], actions: AgentAction[] }
 */
import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";

const AGENT_URL =
  process.env.AGENT_URL ||
  "https://engram-production-fe50.up.railway.app";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requirePremiumAccess(req);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();

  let agentResponse: Response;
  try {
    agentResponse = await fetch(`${AGENT_URL}/chat/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[api/agent/chat/sync] Failed to reach agent:", err);
    return Response.json(
      { error: "Agent unreachable", response: "The AI agent is not running. Please start the agent with `npm run dev` inside the `/agent` directory." },
      { status: 502 }
    );
  }

  const data = await agentResponse.json().catch(() => ({
    error: "Bad response from agent",
    response: "The agent returned an unreadable response.",
  }));

  return Response.json(data, { status: agentResponse.status });
}
