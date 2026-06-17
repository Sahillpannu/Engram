import { searchMemory } from './src/rag/store.ts'
import { QdrantClient } from '@qdrant/js-client-rest'
import 'dotenv/config'

const qdrant = new QdrantClient({ url: process.env.QDRANT_URL })
const COLLECTION = process.env.QDRANT_COLLECTION_ID!

const info = await qdrant.getCollection(COLLECTION)
console.log('Total vectors:', info.vectors_count)

const scroll = await qdrant.scroll(COLLECTION, { limit: 3, with_payload: true })
console.log('Sample points:', JSON.stringify(scroll.points, null, 2))

const results = await searchMemory('university application email', 'hitesh')
console.log('Search results:', JSON.stringify(results, null, 2))
