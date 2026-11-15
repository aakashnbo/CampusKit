import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const placeholderPath = path.join(process.cwd(), "public", "placeholder.jpg");
  const placeholder = await fs.readFile(placeholderPath).catch(() => null);

  try {
    if (!url) {
      if (placeholder)
        return new NextResponse(placeholder, { status: 200, headers: { "Content-Type": "image/jpeg" } });
      return NextResponse.json({ error: "url is required" }, { status: 400 });
    }

    const res = await fetch(url, {
      headers: { "User-Agent": "CampusKitProxy/1.0", Accept: "image/*" },
      redirect: "follow",
    });

    if (!res.ok) {
      if (placeholder)
        return new NextResponse(placeholder, { status: 200, headers: { "Content-Type": "image/jpeg" } });
      return NextResponse.json({ error: "failed to fetch" }, { status: res.status });
    }

    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    return new NextResponse(buffer, {
      status: 200,
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=600" },
    });
  } catch {
    if (placeholder)
      return new NextResponse(placeholder, { status: 200, headers: { "Content-Type": "image/jpeg" } });
    return NextResponse.json({ error: "proxy error" }, { status: 500 });
  }
}