import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

async function setup() {
  const corsair = createClient({ apiKey: process.env.CORSAIR_DEV_KEY! })
  const inst = corsair.instance(process.env.CORSAIR_INSTANCE_ID!)

  console.log("1. Checking instance...")
  const detail = await inst.get()
  console.log("Instance:", detail.name, "ID:", detail.id)

  console.log("\n2. Installing plugins...")

  await inst.plugins.upsert("gmail", { mode: "cautious" })
  console.log("Gmail plugin installed")

  await inst.plugins.upsert("googlecalendar", { mode: "cautious" })
  console.log("Google Calendar plugin installed")

  await inst.plugins.upsert("zoom", { mode: "cautious" })
  console.log("Zoom plugin installed")

  await inst.plugins.upsert("slack", { mode: "cautious" })
  console.log("Slack plugin installed")

  await inst.plugins.upsert("notion", { mode: "cautious" })
  console.log("Notion plugin installed")

  await inst.plugins.upsert("fireflies", { mode: "cautious" })
  console.log("Fireflies plugin installed")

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

  console.log("\n4. Generating connect link...")
  const { url, expiresAt } = await t.connectLink.create({
    plugins: ["gmail", "googlecalendar", "zoom", "slack", "notion", "fireflies"],
    ttlMs: 7 * 24 * 60 * 60 * 1000
  })

  console.log("\n========================================")
  console.log("OPEN THIS URL IN YOUR BROWSER TO CONNECT:")
  console.log(url)
  console.log("Expires:", expiresAt)
  console.log("========================================")
  console.log("\nOnce connected, your agent can read Gmail")
  console.log("and book meetings in Google Calendar.")
}

setup().catch(console.error)
