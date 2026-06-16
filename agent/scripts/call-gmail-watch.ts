import { corsairInstance } from "../src/lib/corsair.js"

// Step 1: Get the OAuth token Corsair has stored
const tenant = corsairInstance.tenant("hitesh")

// Step 2: Try to get credentials
let token: string | null = null

try {
  const creds = await (tenant as any).getCredentials?.("gmail")
  console.log("[CREDS]", JSON.stringify(creds, null, 2))
} catch (e: any) {
  console.log("[CREDS ERROR]", e.message || e)
}

// Step 3: Try calling gmail.api.messages.list to get a token hint
try {
  const messages = await tenant.run("gmail.api.messages.list", {
    userId: "me",
    maxResults: 1
  })
  console.log("[MESSAGES]", JSON.stringify(messages, null, 2))
} catch (e: any) {
  console.log("[MESSAGES ERROR]", e.message || e)
}
