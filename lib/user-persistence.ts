import { eq, sql } from "drizzle-orm";
import { db } from "./db";
import { tenants, userIntegrations, users } from "./schema";
import { UUID_REGEX } from "./debug-log";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_USER_EMAIL = "demo@engram.ai";

export async function ensureDemoUserInDb(): Promise<{ id: string; email: string; name: string }> {
  const existing = await db.select().from(users).where(eq(users.email, DEMO_USER_EMAIL)).limit(1);
  if (existing.length > 0) {
    return {
      id: existing[0].id,
      email: existing[0].email,
      name: existing[0].name ?? "Chaicode Demo",
    };
  }

  const inserted = await db
    .insert(users)
    .values({
      id: DEMO_USER_ID,
      email: DEMO_USER_EMAIL,
      name: "Chaicode Demo",
      authProvider: "demo",
      passwordHash: null,
      subscriptionStatus: "active",
    })
    .returning();

  return {
    id: inserted[0].id,
    email: inserted[0].email,
    name: inserted[0].name ?? "Chaicode Demo",
  };
}

export async function resolveIntegrationUserId(
  rawUserId: string | undefined,
  accessToken: string | undefined
): Promise<string | null> {
  if (rawUserId && UUID_REGEX.test(rawUserId)) {
    return rawUserId;
  }

  if (!accessToken) {
    return null;
  }

  try {
    const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!userInfoRes.ok) {
      return null;
    }

    const googleUser = (await userInfoRes.json()) as { email?: string };
    if (!googleUser.email) {
      return null;
    }

    const userRows = await db.select().from(users).where(eq(users.email, googleUser.email)).limit(1);
    return userRows[0]?.id ?? null;
  } catch {
    return null;
  }
}

export async function persistGoogleIntegrations(
  userId: string,
  tenantId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await db
      .insert(userIntegrations)
      .values([
        { userId, provider: "gmail", tenantId },
        { userId, provider: "googlecalendar", tenantId },
      ])
      .onConflictDoUpdate({
        target: [userIntegrations.userId, userIntegrations.provider],
        set: {
          tenantId,
          connectedAt: sql`now()`,
        },
      });

    await db
      .update(users)
      .set({
        corsairTenantId: tenantId,
        connectedIntegrations: ["gmail", "googlecalendar"],
      })
      .where(eq(users.id, userId));

    return { ok: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}

export async function syncNeonTenantForUser(
  email: string | null | undefined,
  tenantId: string,
  userId?: string | null
): Promise<{ userSynced: boolean; tenantSynced: boolean }> {
  let userSynced = false;
  let tenantSynced = false;

  try {
    let resolvedUserId = userId && UUID_REGEX.test(userId) ? userId : null;

    if (!resolvedUserId && email) {
      const userRows = await db.select().from(users).where(eq(users.email, email)).limit(1);
      resolvedUserId = userRows[0]?.id ?? null;
    }

    if (!resolvedUserId) {
      return { userSynced, tenantSynced };
    }

    await db
      .update(users)
      .set({ corsairTenantId: tenantId })
      .where(eq(users.id, resolvedUserId));
    userSynced = true;

    const existingTenant = await db
      .select()
      .from(tenants)
      .where(eq(tenants.ownerUserId, resolvedUserId))
      .limit(1);

    if (existingTenant.length === 0) {
      await db.insert(tenants).values({
        name: tenantId,
        ownerUserId: resolvedUserId,
      });
      tenantSynced = true;
    } else {
      tenantSynced = true;
    }
  } catch {
    return { userSynced, tenantSynced };
  }

  return { userSynced, tenantSynced };
}
