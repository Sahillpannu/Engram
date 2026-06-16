/**
 * Next.js Route Handler — proxies /api/agent/chat → http://localhost:8000/chat
 *
 * Passes the SSE stream straight through so the browser receives
 * real-time token and tool events without buffering.
 */
import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requirePremiumAccess(req);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();

  let agentResponse: Response;
  try {
    agentResponse = await fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[api/agent/chat] Failed to reach agent:", err);
    return new Response("Agent unreachable", { status: 502 });
  }

  if (!agentResponse.ok) {
    const text = await agentResponse.text().catch(() => "Agent error");
    return new Response(text, { status: agentResponse.status });
  }

  // Pipe the SSE body straight through — no buffering
  return new Response(agentResponse.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
