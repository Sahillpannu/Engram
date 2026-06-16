import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.NEON_URL) {
  throw new Error("NEON_URL is not defined in the environment");
}

const sql = neon(process.env.NEON_URL);
export const db = drizzle(sql, { schema });
