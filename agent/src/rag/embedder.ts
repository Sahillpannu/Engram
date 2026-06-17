import { embedText } from "../lib/embedder.js"

export { embedText }

export function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
  const words = text.split(/\s+/)
  const chunks: string[] = []
  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    chunks.push(words.slice(i, i + chunkSize).join(" "))
    if (i + chunkSize >= words.length) break
  }
  return chunks.filter(c => c.trim().length > 20)
}
