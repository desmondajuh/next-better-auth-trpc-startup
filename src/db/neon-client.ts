// In your neon-client.ts
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

// Explicitly load .env.local if DATABASE_URL is not available
if (!process.env.DATABASE_URL) {
  config({ path: ".env.local" });
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

export const sql = neon(process.env.DATABASE_URL);
