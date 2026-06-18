import { createClient } from "@corsair-dev/app"
import { syncNeonTenantForUser } from "./user-persistence"

if (!process.env.CORSAIR_DEV_KEY) {
  throw new Error("CORSAIR_DEV_KEY is not set")
}
if (!process.env.CORSAIR_INSTANCE_ID) {
  throw new Error("CORSAIR_INSTANCE_ID is not set")
}

export const corsairClient = createClient({
  apiKey: process.env.CORSAIR_DEV_KEY!
})

export const corsairInstance = corsairClient.instance(
  process.env.CORSAIR_INSTANCE_ID!
)

// CLI needs the INSTANCE exported as "corsair", not the client
export const corsair = corsairInstance

export function corsairTenant(tenantId: string) {
  return corsairInstance.tenant(tenantId)
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared tenant helpers — used by all auth routes so the ID derivation logic
// is identical to what the dashboard frontend uses in getTenantId().
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Derives a stable Corsair tenant ID from the user's name and email.
 * Logic mirrors getTenantId() in app/dashboard/page.tsx.
 */
export function getTenantIdFromPayload(name?: string | null, email?: string | null): string {
  if (email) {
    const prefix = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "-")
    if (prefix) return prefix
  }
  if (name) {
    const firstWord = name.trim().split(/\s+/)[0].toLowerCase()
    if (firstWord) return firstWord
  }
  return "default"
}

/**
 * Idempotently provisions a Corsair tenant for the given user.
 * Silently ignores "already exists" errors so it is safe to call on every login.
 * Failures are logged but never thrown — auth should never fail because of this.
 */
export async function provisionTenant(
  name?: string | null,
  email?: string | null,
  userId?: string | null
): Promise<string> {
  const tenantId = getTenantIdFromPayload(name, email)
  try {
    // Check if tenant already exists
    await corsairInstance.tenant(tenantId).get()
    console.log(`[CORSAIR] Tenant already exists: ${tenantId}`)
  } catch {
    // Not found — create it
    try {
      await corsairInstance.tenants.create(tenantId)
      console.log(`[CORSAIR] Tenant created: ${tenantId}`)
    } catch (createErr: unknown) {
      // Log but don't rethrow — tenant provisioning must never break auth
      console.error(`[CORSAIR] Failed to create tenant ${tenantId}:`, createErr)
    }
  }

  const neonSync = await syncNeonTenantForUser(email, tenantId, userId)
  if (!neonSync.userSynced) {
    console.warn(`[CORSAIR] Neon user tenant sync skipped for tenant: ${tenantId}`)
  } else if (!neonSync.tenantSynced) {
    console.warn(`[CORSAIR] Neon tenants row sync incomplete for tenant: ${tenantId}`)
  } else {
    console.log(`[CORSAIR] Neon tenant synced for tenant: ${tenantId}`)
  }

  return tenantId
}