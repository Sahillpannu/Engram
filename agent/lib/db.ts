import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema.js";

const connectionString = process.env.NEON_URL || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("NEON_URL or DATABASE_URL is not defined in the environment");
}

const sql = neon(connectionString);
export const db = drizzle(sql, { schema });
