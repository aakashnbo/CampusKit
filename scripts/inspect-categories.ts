import { createClient } from "@libsql/client";
import "dotenv/config";

async function main() {
  const url = process.env.TURSO_DATABASE_URL as string;
  const authToken = process.env.TURSO_AUTH_TOKEN as string;
  const client = createClient({ url, authToken });
  const schema = await client.execute("PRAGMA table_info(categories)");
  console.log("table_info(categories):", schema.rows);
  const count = await client.execute("SELECT COUNT(*) AS n FROM categories");
  console.log("category_count:", count.rows);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
