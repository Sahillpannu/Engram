/**
 * Next.js Route Handler — proxies /api/agent/ingest → http://localhost:8000/ingest
 *
 * Forwards document ingest requests to the agent service which chunks,
 * embeds, and stores them in Qdrant.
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
    agentResponse = await fetch("http://localhost:8000/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    console.error("[api/agent/ingest] Failed to reach agent:", err);
    return new Response("Agent unreachable", { status: 502 });
  }

  const data = await agentResponse.json().catch(() => ({ error: "Bad response" }));

  return Response.json(data, { status: agentResponse.status });
}
