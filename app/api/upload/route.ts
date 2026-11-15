import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { db } from "@/db/client";
import { bookmarks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const slug = (form.get("slug") as string) || "file";
    const bookmarkId = form.get("bookmarkId") as string | null;

    if (!(file instanceof Blob)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const type = file.type || "application/octet-stream";
    if (!type.startsWith("image/")) {
      return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const maxBytes = 8 * 1024 * 1024;
    if (buf.length > maxBytes) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });

    const ext = type.split("/")[1] || "png";
    const filename = `${slug}-og-${Date.now()}.${ext}`;
    const filepath = path.join(uploadsDir, filename);
    await fs.writeFile(filepath, buf);

    const url = `/uploads/${filename}`;

    if (bookmarkId) {
      await db
        .update(bookmarks)
        .set({ ogImage: url })
        .where(eq(bookmarks.id, Number(bookmarkId)));
    } else if (slug) {
      await db
        .update(bookmarks)
        .set({ ogImage: url })
        .where(eq(bookmarks.slug, slug));
    }

    revalidatePath("/admin");
    revalidatePath("/");
    if (slug) {
      revalidatePath(`/${slug}`);
    }

    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}