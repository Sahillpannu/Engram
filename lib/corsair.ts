import { createClient } from "@corsair-dev/app"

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