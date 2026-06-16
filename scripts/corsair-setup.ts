import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

import { INTEGRATIONS_REGISTRY } from "../lib/integrations/registry"

// The Corsair SDK uses a strict literal union for plugin IDs.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CorsairPluginId = any;

async function setup() {
  const corsair = createClient({ apiKey: process.env.CORSAIR_DEV_KEY! })
  const inst = corsair.instance(process.env.CORSAIR_INSTANCE_ID!)

  console.log("1. Checking instance...")
  const detail = await inst.get()
  console.log("Instance:", detail.name, "ID:", detail.id)

  console.log("\n2. Installing plugins from registry...")

  const installed: string[] = []
  const skipped: string[] = []

  for (const integration of INTEGRATIONS_REGISTRY) {
    if (!integration.corsairPluginId) continue

    try {
      await inst.plugins.upsert(integration.corsairPluginId as CorsairPluginId, { mode: "cautious" })
      console.log(`  ✓ ${integration.name} (${integration.corsairPluginId}) installed`)
      installed.push(integration.corsairPluginId)
    } catch (err) {
      console.warn(
        `  ⚠ ${integration.name} (${integration.corsairPluginId}) skipped:`,
        err instanceof Error ? err.message : String(err)
      )
      skipped.push(integration.corsairPluginId)
    }
  }

  console.log(`\n   Installed: ${installed.length} plugins`)
  console.log(`   Skipped:   ${skipped.length} plugins`)
  if (skipped.length > 0) {
    console.log("   Skipped IDs:", skipped.join(", "))
  }

  console.log("\n3. Creating tenant for you (Hitesh)...")

  const tenantId = "hitesh"

  try {
    const existing = await inst.tenant(tenantId).get()
    console.log("Tenant already exists:", existing.id)
  } catch {
    await inst.tenants.create(tenantId)
    console.log("Tenant created:", tenantId)
  }

  const t = inst.tenant(tenantId)

  console.log("\n4. Generating connect link for all installed plugins...")

  if (installed.length > 0) {
    const { url, expiresAt } = await t.connectLink.create({
      plugins: installed as CorsairPluginId[],
      ttlMs: 7 * 24 * 60 * 60 * 1000,
    })

    console.log("\n========================================")
    console.log("OPEN THIS URL IN YOUR BROWSER TO CONNECT:")
    console.log(url)
    console.log("Expires:", expiresAt)
    console.log("========================================")
    console.log(`\nOnce connected, your agent can access all ${installed.length} integrations.`)
  } else {
    console.log("\nNo plugins were installed. Check your CORSAIR_DEV_KEY and CORSAIR_INSTANCE_ID.")
  }
}

setup().catch(console.error)
