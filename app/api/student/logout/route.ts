import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("student_token", "", { httpOnly: true, sameSite: "lax", maxAge: 0 });
  return res;
}

