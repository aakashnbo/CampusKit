import { boho } from "@/lib/boho";
import { NextRequest, NextResponse } from "next/server";
import { verifyStudentToken } from "@/lib/student-auth";

const adminPaths = [
  "/admin",
  "/admin/basic",
  "/admin/manage",
  "/api/bookmarks",
  "/api/generate",
  "/api/metadata",
];

const studentPaths = [
  "/dashboard",
  "/api/student/saved",
];

export default async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  if (adminPaths.some((p) => pathname.startsWith(p))) {
    return boho.middleware(req);
  }
  if (studentPaths.some((p) => pathname.startsWith(p))) {
    const token = req.cookies.get("student_token")?.value;
    if (!token) {
      return NextResponse.redirect(new URL("/student/login", req.url));
    }
    try {
      await verifyStudentToken(token);
      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL("/student/login", req.url));
    }
  }
  return NextResponse.next();
}
