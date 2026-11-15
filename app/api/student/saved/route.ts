import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db/client";
import { savedBookmarks, bookmarks } from "@/db/schema";
import { verifyStudentToken } from "@/lib/student-auth";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

export async function GET() {
  const token = cookies().get("student_token")?.value;
  if (!token) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await verifyStudentToken(token);
  const rows = await db
    .select({
      id: bookmarks.id,
      url: bookmarks.url,
      title: bookmarks.title,
      slug: bookmarks.slug,
      description: bookmarks.description,
      favicon: bookmarks.favicon,
      ogImage: bookmarks.ogImage,
      overview: bookmarks.overview,
      isArchived: bookmarks.isArchived,
      isFavorite: bookmarks.isFavorite,
    })
    .from(savedBookmarks)
    .leftJoin(bookmarks, eq(savedBookmarks.bookmarkId, bookmarks.id))
    .where(eq(savedBookmarks.studentId, id));
  return NextResponse.json(rows);
}

const bodySchema = z.object({ bookmarkId: z.number() });

export async function POST(req: Request) {
  const token = cookies().get("student_token")?.value;
  if (!token) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await verifyStudentToken(token);
  const body = await req.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { bookmarkId } = parsed.data;
  try {
    await db.insert(savedBookmarks).values({ studentId: id, bookmarkId });
  } catch (e) {
    // Ignore unique constraint errors
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const token = cookies().get("student_token")?.value;
  if (!token) return NextResponse.json({ error: "unauth" }, { status: 401 });
  const { id } = await verifyStudentToken(token);
  const body = await req.json();
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { bookmarkId } = parsed.data;
  await db.delete(savedBookmarks).where(and(eq(savedBookmarks.studentId, id), eq(savedBookmarks.bookmarkId, bookmarkId)));
  return NextResponse.json({ ok: true });
}
