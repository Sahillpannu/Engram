import { Client } from "@neondatabase/serverless"
import * as dotenv from "dotenv"
dotenv.config({ path: ".env.local" })


async function runTest() {
  const connectionString = process.env.NEON_URL
  if (!connectionString) {
    console.error("Error: NEON_URL is not defined in .env.local")
    process.exit(1)
  }

  // Parse the host name from the connection string for logging
  let host = "unknown"
  try {
    const parsed = new URL(connectionString)
    host = parsed.hostname
  } catch (e) {
    // If it's a non-standard connection string, try a simple regex/split
    const match = connectionString.match(/@([^/:]+)/)
    if (match) {
      host = match[1]
    }
  }

  console.log("Database URL used (masked password):", connectionString.replace(/:([^:@]+)@/, ":****@"))

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  })

  try {
    await client.connect()
    console.log("Connection success: TRUE")
    console.log("Database host:", host)

    // Execute SELECT NOW()
    const nowRes = await client.query("SELECT NOW();")
    const dbTimestamp = nowRes.rows[0].now
    console.log("Current timestamp:", dbTimestamp)

    // Step 5: List all tables across user schemas
    console.log("\n--- Executing user schemas tables query ---")
    const tablesRes = await client.query(`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema');
    `)
    const tablesWithSchema = tablesRes.rows.map(r => `${r.table_schema}.${r.table_name}`)
    const tables = tablesRes.rows.map(r => r.table_name)
    console.log("Tables found across schemas:", tablesWithSchema.length > 0 ? tablesWithSchema.join(", ") : "(none)")


    // Step 7: Check if __drizzle_migrations table exists and queries history
    const drizzleMigTable = tablesRes.rows.find(r => r.table_name === "__drizzle_migrations")
    if (drizzleMigTable) {
      console.log("\n--- Checking Drizzle Migrations table ---")
      try {
        const migrationsRes = await client.query(`SELECT * FROM "${drizzleMigTable.table_schema}"."__drizzle_migrations" ORDER BY created_at DESC;`)
        console.log("Executed migrations:")
        console.log(JSON.stringify(migrationsRes.rows, null, 2))
      } catch (err: any) {
        console.log("Failed to query __drizzle_migrations:", err.message)
      }
    } else {
      console.log("\nTable '__drizzle_migrations' does not exist in the database.")
    }

    // Step 8: Row counts
    console.log("\n--- Checking Row Counts for requested tables ---")
    const tablesToCheck = ["users", "conversations", "messages", "embeddings", "tenants"]
    for (const t of tablesToCheck) {
      if (tables.includes(t)) {
        try {
          const countRes = await client.query(`SELECT COUNT(*) FROM "${t}";`)
          console.log(`Row count for table '${t}': ${countRes.rows[0].count}`)
        } catch (err: any) {
          console.log(`Row count for table '${t}': FAILED (${err.message})`)
        }
      } else {
        console.log(`Table '${t}' does not exist in the database. Cannot get row count.`)
      }
    }

    await client.end()
  } catch (err: any) {
    console.log("Connection success: FALSE")
    console.error("Error connecting to database:", err.message || err)
    process.exit(1)
  }
}

runTest()
