import { eq, or, sql } from "drizzle-orm";
import { db } from "./db";
import { users } from "./schema";
import { getTenantIdFromPayload } from "./corsair";

/** Resolve Neon userId from Corsair tenantId for webhook/cache scoping. */
export async function resolveUserIdFromTenantId(tenantId: string): Promise<string | null> {
  const [byTenant] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.corsairTenantId, tenantId))
    .limit(1);

  if (byTenant) return byTenant.id;

  const allUsers = await db.select({ id: users.id, email: users.email, name: users.name }).from(users);
  for (const u of allUsers) {
    if (getTenantIdFromPayload(u.name, u.email) === tenantId) return u.id;
  }

  return null;
}
