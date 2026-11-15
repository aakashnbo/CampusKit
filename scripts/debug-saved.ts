import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import { createClient } from "@libsql/client";
import crypto from "crypto";

async function main() {
  const url = process.env.TURSO_DATABASE_URL!;
  const authToken = process.env.TURSO_AUTH_TOKEN!;
  if (!url || !authToken) throw new Error("Missing Turso env");
  const client = createClient({ url, authToken });

  const students = await client.execute("SELECT id, email FROM students LIMIT 5");
  let studentId: number;
  if (students.rows.length === 0) {
    const email = `test${Date.now()}@school.edu`;
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync("password123", salt, 64).toString("hex");
    await client.execute({
      sql: "INSERT INTO students(email, password_hash, password_salt) VALUES(?, ?, ?)",
      args: [email, hash, salt],
    });
    const created = await client.execute("SELECT id FROM students WHERE email = '" + email + "' LIMIT 1");
    studentId = Number(created.rows[0]?.id);
    console.log("Created test student:", email, studentId);
  } else {
    studentId = Number(students.rows[0].id);
    console.log("Using existing student:", students.rows[0].email, studentId);
  }

  const bms = await client.execute("SELECT id, title FROM bookmarks LIMIT 5");
  if (bms.rows.length === 0) throw new Error("No bookmarks found. Seed the DB.");
  const bookmarkId = Number(bms.rows[0].id);
  console.log("Using bookmark:", bms.rows[0].title, bookmarkId);

  await client.execute({
    sql: "INSERT OR IGNORE INTO saved_bookmarks(student_id, bookmark_id) VALUES(?, ?)",
    args: [studentId, bookmarkId],
  });
  console.log("Inserted saved_bookmark (ignored if duplicate)");

  const saved = await client.execute({
    sql: `SELECT s.id as sid, b.id as bid, b.title
          FROM saved_bookmarks s
          LEFT JOIN bookmarks b ON s.bookmark_id = b.id
          WHERE s.student_id = ?`,
    args: [studentId],
  });
  console.log("Saved count:", saved.rows.length);
  console.table(saved.rows);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

