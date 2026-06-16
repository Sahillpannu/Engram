import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const CORSAIR_API_KEY = process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!

async function inspectTools() {
  const corsair = createClient({
    apiKey: CORSAIR_API_KEY,
  })

  const inst = corsair.instance(CORSAIR_INSTANCE_ID)
  const t = inst.tenant("hitesh")

  try {
    console.log("Creating Vercel AI SDK MCP Client...")
    const mcpClient = await t.mcp.createVercelClient()
    console.log("Fetching registered tools...")
    const tools = await mcpClient.tools()
    
    console.log("\n--- List of Registered Corsair Tools ---")
    const toolNames = Object.keys(tools)
    console.log("Total tools:", toolNames.length)
    console.log("Tools list:", toolNames.join("\n"))
    
    const calTools = toolNames.filter(name => name.toLowerCase().includes("calendar") || name.toLowerCase().includes("cal"))
    console.log("\nCalendar-related Tools:", calTools.join("\n") || "(none)")
    
    if (mcpClient.close) {
      await mcpClient.close()
    }
  } catch (err: any) {
    console.error("Failed to inspect tools:", err.message || err)
  }
}

inspectTools()
