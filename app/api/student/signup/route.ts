import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { students } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { hashPassword, signStudentToken } from "@/lib/student-auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const { email, password } = parsed.data;
  const existing = await db.select().from(students).where(eq(students.email, email)).limit(1);
  if (existing.length) return NextResponse.json({ error: "exists" }, { status: 409 });

  const { hash, salt } = hashPassword(password);
  const inserted = await db.insert(students).values({ email, passwordHash: hash, passwordSalt: salt }).returning({ id: students.id });
  const id = inserted[0].id as number;
  const token = await signStudentToken({ id, email });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("student_token", token, { httpOnly: true, sameSite: "lax" });
  return res;
}

