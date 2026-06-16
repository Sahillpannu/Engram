import { corsairInstance } from "../lib/corsair"

const result = await corsairInstance.plugins.gmail.webhook.subscribe({
  tenantId: "hitesh",
  topicName: "projects/engram-ai-499413/topics/engram_AI"
})

console.log(JSON.stringify(result, null, 2))
