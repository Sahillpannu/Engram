import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const CORSAIR_API_KEY = process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!

async function inspectMcp() {
  const corsair = createClient({
    apiKey: CORSAIR_API_KEY,
  })

  const inst = corsair.instance(CORSAIR_INSTANCE_ID)
  const t = inst.tenant("hitesh")

  try {
    console.log("Creating temporary MCP key...")
    const key = await t.mcpKeys.create("temp-inspect-mcp")
    console.log("MCP HTTP URL:", key.mcpHttpUrl)

    // 1. Initialize MCP Session
    console.log("Sending initialize request...")
    const initResponse = await fetch(key.mcpHttpUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Authorization": `Bearer ${key.secret}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "init-1",
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: {
            name: "corsair-mcp-inspector",
            version: "1.0.0"
          }
        }
      })
    })

    if (!initResponse.ok) {
      throw new Error(`Init HTTP error: ${initResponse.status} ${initResponse.statusText}. Text: ${await initResponse.text()}`)
    }

    const initData = await initResponse.json() as any
    console.log("Initialize response:", JSON.stringify(initData, null, 2))

    // 2. List Tools
    console.log("\nSending tools/list request...")
    const listResponse = await fetch(key.mcpHttpUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Authorization": `Bearer ${key.secret}`,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "list-1",
        method: "tools/list",
        params: {}
      })
    })

    if (!listResponse.ok) {
      throw new Error(`List HTTP error: ${listResponse.status} ${listResponse.statusText}. Text: ${await listResponse.text()}`)
    }

    const listData = await listResponse.json() as any
    console.log("\n--- Registered Tools ---")
    const tools = listData.result?.tools || []
    console.log(`Found ${tools.length} tools:`)
    for (const tool of tools) {
      console.log(`- ${tool.name}: ${tool.description?.slice(0, 80)}...`)
    }

    // Revoke key
    console.log("\nRevoking key...")
    await t.mcpKeys.revoke(key.id)
  } catch (err: any) {
    console.error("MCP inspection failed:", err.message || err)
  }
}

inspectMcp()
