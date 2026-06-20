import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyJwt, extractBearerToken } from "@/lib/auth";
import { db } from "@/lib/db";
import { entities } from "@/lib/schema";
import { and, eq, ilike, or } from "drizzle-orm";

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
    if (token) return verifyJwt(token);
  } catch {}
  return null;
}

/**
 * GET /api/entities?type=person|company|project|topic&q=search
 * Returns a paginated list of entities for the authenticated user.
 */
export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as "person" | "company" | "project" | "topic" | null;
  const q = searchParams.get("q")?.trim();

  const conditions = [eq(entities.userId, user.id)];

  if (type) conditions.push(eq(entities.type, type));

  if (q) {
    conditions.push(
      or(
        ilike(entities.name, `%${q}%`),
        ilike(entities.normalizedName, `%${q}%`)
      )!
    );
  }

  const rows = await db
    .select()
    .from(entities)
    .where(and(...conditions))
    .limit(100)
    .orderBy(entities.lastInteractionAt);

  return NextResponse.json({ entities: rows });
}
