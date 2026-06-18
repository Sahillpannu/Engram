import { NextRequest } from "next/server";

const AGENT_URL =
  process.env.AGENT_URL ||
  process.env.NEXT_PUBLIC_AGENT_URL ||
  "http://localhost:8000";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
): Promise<Response> {
  const { tenantId } = await params;
  const targetUrl = `${AGENT_URL.replace(/\/$/, "")}/daily-summary/${encodeURIComponent(tenantId)}`;

  try {
    const agentResponse = await fetch(targetUrl);
    const data = await agentResponse.json().catch(() => ({ ready: false, error: "Bad response from agent" }));

    return Response.json(data, { status: agentResponse.status });
  } catch (err) {
    console.error("[api/agent/daily-summary] Failed to reach agent:", err);
    return Response.json({ ready: false, error: "Agent unreachable" }, { status: 502 });
  }
}
