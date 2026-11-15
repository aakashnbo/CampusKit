import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { url, searchResults } = await req.json();

    if (!process.env.OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENROUTER_API_KEY" },
        { status: 500 },
      );
    }

    const model = process.env.OPENROUTER_MODEL || "google/gemini-1.5-flash";

    const prompt = `You are generating content for a student benefits directory.
Website URL: ${url}
Optional scraped/search data (JSON): ${searchResults ?? ""}

Write a concise 2-4 sentence overview describing the tool or offer for students. Keep it factual and useful. Avoid marketing fluff and first-person voice.`;

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: "You concisely summarize student perks." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json(
        { error: `OpenRouter error: ${err}` },
        { status: res.status },
      );
    }

    const json = await res.json();
    const overview: string =
      json?.choices?.[0]?.message?.content?.trim() || "";

    return NextResponse.json({ overview });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
