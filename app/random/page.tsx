import { redirect } from "next/navigation";
import { getAllBookmarks } from "@/lib/data";

export default async function RandomPage() {
  const all = await getAllBookmarks();
  const candidates = all.filter((b) => !b.isArchived);
  if (candidates.length === 0) {
    redirect("/");
  }
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  redirect(`/${pick.slug}`);
}

