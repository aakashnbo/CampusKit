import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { students } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { verifyPassword, signStudentToken } from "@/lib/student-auth";

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { email, password } = parsed.data;
  const rows = await db.select().from(students).where(eq(students.email, email)).limit(1);
  if (!rows.length) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const u = rows[0];
  const ok = verifyPassword(password, u.passwordSalt!, u.passwordHash!);
  if (!ok) return NextResponse.json({ error: "wrong_password" }, { status: 401 });
  const token = await signStudentToken({ id: u.id as number, email: u.email! });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("student_token", token, { httpOnly: true, sameSite: "lax" });
  return res;
}

