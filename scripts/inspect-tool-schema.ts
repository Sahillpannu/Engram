import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const CORSAIR_API_KEY = process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!

async function inspectSchema() {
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
    
    if (tools.get_schema) {
      console.log("Executing get_schema for googlecalendar.api.events.getMany...")
      const result = await tools.get_schema.execute({
        path: "googlecalendar.api.events.getMany"
      })
      console.log("\n--- get_schema Result ---")
      console.log(JSON.stringify(result, null, 2))
    } else {
      console.log("get_schema tool not found.")
    }
    
    if (mcpClient.close) {
      await mcpClient.close()
    }
  } catch (err: any) {
    console.error("Failed to get schema:", err.message || err)
  }
}

inspectSchema()
