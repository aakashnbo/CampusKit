import { cookies } from "next/headers";
import { verifyStudentToken } from "@/lib/student-auth";
import { getSavedBookmarksByStudent } from "@/lib/data";
import { Section, Container } from "@/components/craft";
import { BookmarkGrid } from "@/components/bookmark-grid";
import { BookmarkCard } from "@/components/bookmark-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Bookmark } from "lucide-react";

export default async function DashboardPage() {
  const token = cookies().get("student_token")?.value;
  if (!token) return null;
  const { id } = await verifyStudentToken(token);
  const bookmarks = await getSavedBookmarksByStudent(id);
  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background to-accent/10" />
      <Section>
        <Container>
          <div className="space-y-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2">
                  <Bookmark className="h-6 w-6 text-primary" />
                  <h1 className="text-3xl font-bold tracking-tight">My Saved Tools</h1>
                </div>
                <p className="text-sm text-muted-foreground">Quick access to your favorite student resources</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{bookmarks.length} saved</Badge>
                <Button asChild>
                  <Link href="/">Explore</Link>
                </Button>
              </div>
            </div>
            {bookmarks.length === 0 ? (
              <div className="rounded-2xl border bg-card p-10 text-center shadow-sm">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <Bookmark className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="mb-2 text-lg font-semibold">No saved tools yet</div>
                <p className="mb-5 text-sm text-muted-foreground">Save tools from the catalog and they will appear here.</p>
                <Button asChild>
                  <Link href="/">Browse resources</Link>
                </Button>
              </div>
            ) : (
              <BookmarkGrid>
                {bookmarks.map((bookmark) => (
                  <BookmarkCard
                    key={bookmark.id}
                    bookmark={{
                      id: bookmark.id,
                      url: bookmark.url,
                      title: bookmark.title,
                      description: bookmark.description,
                      category: undefined,
                      favicon: bookmark.favicon,
                      overview: bookmark.overview,
                      ogImage: bookmark.ogImage,
                      isArchived: bookmark.isArchived,
                      isFavorite: bookmark.isFavorite,
                      slug: bookmark.slug,
                    }}
                    initialSaved={true}
                  />
                ))}
              </BookmarkGrid>
            )}
          </div>
        </Container>
      </Section>
    </div>
  );
}
