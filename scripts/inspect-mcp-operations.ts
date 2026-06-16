import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const CORSAIR_API_KEY = process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!

async function inspectOperations() {
  const corsair = createClient({
    apiKey: CORSAIR_API_KEY,
  })

  const inst = corsair.instance(CORSAIR_INSTANCE_ID)
  const t = inst.tenant("hitesh")

  try {
    console.log("Creating Vercel AI SDK MCP Client...")
    const mcpClient = await t.mcp.createVercelClient()
    console.log("Fetching registered tools...")
    const tools = await mcpClient.tools() as any
    
    if (tools.list_operations) {
      console.log("Executing list_operations tool...")
      const result = await tools.list_operations.execute({})
      console.log("\n--- list_operations Result ---")
      console.log(JSON.stringify(result, null, 2))
    } else {
      console.log("list_operations tool not found.")
    }
    
    if (mcpClient.close) {
      await mcpClient.close()
    }
  } catch (err: any) {
    console.error("Failed to list operations:", err.message || err)
  }
}

inspectOperations()
