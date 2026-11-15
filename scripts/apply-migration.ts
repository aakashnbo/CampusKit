import { createClient } from "@libsql/client";
import "dotenv/config";
import fs from "fs";
import path from "path";

async function main() {
  const url = process.env.TURSO_DATABASE_URL as string;
  const authToken = process.env.TURSO_AUTH_TOKEN as string;
  if (!url || !authToken) {
    throw new Error("Missing TURSO credentials");
  }
  const client = createClient({ url, authToken });

  const dir = path.join(process.cwd(), "migrations");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const f of files) {
    const filePath = path.join(dir, f);
    const sql = fs.readFileSync(filePath, "utf-8");
    const statements = sql
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);
    console.log(`Applying ${f} (${statements.length} statements)`);
    for (const stmt of statements.length ? statements : [sql]) {
      const firstLine = stmt.split("\n")[0];
      console.log("  ", firstLine);
      try {
        await client.execute(stmt);
      } catch (e) {
        console.warn("   Skipped (already applied?)");
      }
    }
  }
  console.log("Applied all SQL migrations");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
