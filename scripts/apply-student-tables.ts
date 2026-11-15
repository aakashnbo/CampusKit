import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { createClient } from "@libsql/client";

async function main() {
  const url = process.env.TURSO_DATABASE_URL!;
  const authToken = process.env.TURSO_AUTH_TOKEN!;
  const client = createClient({ url, authToken });

  const sqls = [
    `CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );`,
    `CREATE TABLE IF NOT EXISTS saved_bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      bookmark_id INTEGER NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      UNIQUE(student_id, bookmark_id),
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (bookmark_id) REFERENCES bookmarks(id)
    );`,
  ];

  for (const sql of sqls) {
    await client.execute(sql);
  }
  console.log("Applied student tables.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

