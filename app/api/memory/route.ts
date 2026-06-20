import { NextRequest, NextResponse } from "next/server";
import { verifyJwt, extractBearerToken } from "@/lib/auth";
import { getTenantIdFromPayload } from "@/lib/corsair";
import { cookies } from "next/headers";

const AGENT_URL = process.env.AGENT_URL || "http://localhost:8000";

async function getSessionUser(req: NextRequest) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = extractBearerToken(authHeader);
      return verifyJwt(token);
    }
  } catch {}

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (token) {
      return verifyJwt(token);
    }
  } catch {}

  return null;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenantId = getTenantIdFromPayload(user.name, user.email);

  try {
    const response = await fetch(`${AGENT_URL}/memory/${tenantId}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch memories from agent: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("[api/memory] Error fetching memories from agent:", err);
    return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenantId = getTenantIdFromPayload(user.name, user.email);
  const { searchParams } = new URL(req.url);
  const memoryId = searchParams.get("id");
  const clearAll = searchParams.get("all") === "true";

  try {
    let url = `${AGENT_URL}/memory/${tenantId}`;
    if (memoryId) {
      url += `/${memoryId}`;
    } else if (!clearAll) {
      return NextResponse.json({ error: "Missing delete query parameter: id or all" }, { status: 400 });
    }

    const response = await fetch(url, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" }
    });

    if (!response.ok) {
      throw new Error(`Failed to delete memories: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err: any) {
    console.error("[api/memory] Error deleting memories via agent:", err);
    return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 });
  }
}
