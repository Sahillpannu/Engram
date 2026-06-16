import { createClient } from "@corsair-dev/app"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })

const CORSAIR_API_KEY = process.env.CORSAIR_DEV_KEY || process.env.CORSAIR_API_KEY!
const CORSAIR_INSTANCE_ID = process.env.CORSAIR_INSTANCE_ID!

const paths = [
  "gmail.db.messages.search",
  "googlecalendar.api.events.getMany",
  "googlecalendar.db.events.list",
  "googlecalendar.api.events.list"
]

async function testCalendar() {
  const corsair = createClient({
    apiKey: CORSAIR_API_KEY,
  })

  const inst = corsair.instance(CORSAIR_INSTANCE_ID)
  const t = inst.tenant("hitesh")

  for (const path of paths) {
    try {
      console.log(`Running ${path}...`)
      const result = await t.run(path, { limit: 1 })
      console.log(`Result for ${path}: success=${result.success}`)
      if (!result.success) {
        console.log(`(signInLink present: ${!!(result as any).signInLink})`)
      } else {
        console.log(`Data:`, JSON.stringify(result.data, null, 2))
      }
    } catch (err: any) {
      console.log(`Failed for ${path}:`, err.message || err)
    }
  }
}

testCalendar()
