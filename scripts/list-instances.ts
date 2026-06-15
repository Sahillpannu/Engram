import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"

dotenv.config({ path: ".env.local" })

async function main() {
  const corsair = createClient({
    apiKey: process.env.CORSAIR_DEV_KEY!,
  })

  console.log("Fetching instances...")

  const instances = await corsair.instances.list()

  console.log(
    JSON.stringify(instances, null, 2)
  )
}

main().catch(console.error)
