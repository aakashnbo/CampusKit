import { NextResponse } from "next/server";
import { db } from "@/db/client";
import { bookmarks, claims } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isStudentEmail } from "@/lib/utils";

export async function POST(
  req: Request,
  { params }: { params: { slug: string } },
) {
  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!isStudentEmail(email)) {
      return NextResponse.json({ error: "Student email required" }, { status: 403 });
    }

    const [row] = await db
      .select({ bookmarks })
      .from(bookmarks)
      .where(eq(bookmarks.slug, params.slug))
      .limit(1);

    const result = row?.bookmarks;

    if (!result) {
      return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    }

    // proceed regardless; UI indicates student-only status

    await db.insert(claims).values({
      bookmarkId: result.id,
      email,
    });

    const res = NextResponse.json({
      success: true,
      claimUrl: result.claimUrl || result.url,
      claimInstructions: result.claimInstructions || null,
      provider: result.provider || null,
      slug: result.slug,
    });
    res.cookies.set("student_verified", email, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60,
      sameSite: "lax",
      path: "/",
    });
    return res;
  } catch (error) {
    console.error("Claim error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
