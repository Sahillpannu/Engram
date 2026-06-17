import { NextRequest, NextResponse } from "next/server";
import { requirePremiumAccess } from "@/lib/auth";

const AGENT_URL =
  process.env.AGENT_URL ||
  "https://engram-production-fe50.up.railway.app";

export async function POST(req: NextRequest): Promise<Response> {
  try {
    await requirePremiumAccess(req);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unauthorized";
    return NextResponse.json({ error: message }, { status: 403 });
  }

  const body = await req.json();

  let agentResponse: Response;
  try {
    agentResponse = await fetch(`${AGENT_URL}/actions/execute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[api/actions/execute] Failed to reach agent:", err);
    return NextResponse.json(
      { success: false, message: "Agent unreachable" },
      { status: 502 }
    );
  }

  const data = await agentResponse.json().catch(() => ({
    success: false,
    message: "Bad response from agent",
  }));

  return NextResponse.json(data, { status: agentResponse.status });
}
