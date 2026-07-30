import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// Load .env.local with override to ensure it takes precedence over shell env vars
config({ path: ".env.local", override: true });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
