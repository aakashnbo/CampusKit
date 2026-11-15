// React + Next Imports
import React from "react";
import { Suspense } from "react";

// Database Imports
import { getAllBookmarks, getAllCategories, getSavedBookmarkIdsByStudent } from "@/lib/data";
import { cookies } from "next/headers";
import { verifyStudentToken } from "@/lib/student-auth";

// Component Imports
import { Main, Section, Container } from "@/components/craft";
import { BookmarkCard } from "@/components/bookmark-card";
import { BookmarkGrid } from "@/components/bookmark-grid";
import { ExploreControls } from "@/components/explore-controls";
import { Hero } from "@/components/hero";

import Balancer from "react-wrap-balancer";

export default async function Home({
  searchParams,
}: {
  searchParams: {
    category?: string;
    search?: string;
    student?: string;
    favorites?: string;
    claimable?: string;
    sort?: string;
  };
}) {
  const [bookmarks, categories] = await Promise.all([
    getAllBookmarks(),
    getAllCategories(),
  ]);
  const token = cookies().get("student_token")?.value;
  let savedIds: number[] = [];
  if (token) {
    try {
      const { id } = await verifyStudentToken(token);
      savedIds = await getSavedBookmarkIdsByStudent(id);
    } catch {}
  }

  let filteredBookmarks = bookmarks
    .filter(
      (bookmark) =>
        !searchParams.category ||
        bookmark.category?.id.toString() === searchParams.category,
    )
    .filter((bookmark) => {
      if (!searchParams.search) return true;
      const searchTerm = searchParams.search.toLowerCase();
      return (
        bookmark.title.toLowerCase().includes(searchTerm) ||
        bookmark.description?.toLowerCase().includes(searchTerm) ||
        bookmark.category?.name.toLowerCase().includes(searchTerm) ||
        bookmark.notes?.toLowerCase().includes(searchTerm) ||
        bookmark.overview?.toLowerCase().includes(searchTerm)
      );
    })
    .filter((bookmark) =>
      searchParams.student === "1" ? bookmark.isStudentOnly === true : true,
    )
    .filter((bookmark) =>
      searchParams.claimable === "1" ? Boolean(bookmark.claimUrl) : true,
    )
    .filter((bookmark) =>
      searchParams.favorites === "1" ? bookmark.isFavorite === true : true,
    );

  if (searchParams.sort === "alpha") {
    filteredBookmarks = filteredBookmarks.sort((a, b) =>
      a.title.localeCompare(b.title),
    );
  } else if (searchParams.sort === "favorites") {
    filteredBookmarks = filteredBookmarks.sort((a, b) => {
      if (a.isFavorite === b.isFavorite) return 0;
      return a.isFavorite ? -1 : 1;
    });
  } else {
    filteredBookmarks = filteredBookmarks.sort((a, b) => {
      const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bt - at;
    });
  }

  return (
    <Main>
      <Section>
        <Container>
          <Hero />

          <div className="mt-16 space-y-6">
            <Suspense fallback={<div>Loading filters...</div>}>
              {(() => {
                const desired = [
                  "developer-tools",
                  "design-tools",
                  "cloud-credits",
                  "education-platforms",
                  "productivity",
                  "research-tools",
                  "security-tools",
                  "ai-tools",
                  "writing-tools",
                ];
                const ordered = desired
                  .map((id) => categories.find((c) => c.id === id))
                  .filter((c): c is typeof categories[number] => Boolean(c));
                return (
                  <ExploreControls
                    categories={ordered.map((cat) => ({
                      id: cat.id.toString(),
                      name: cat.name,
                      color: cat.color || undefined,
                      icon: cat.icon || undefined,
                    }))}
                  />
                );
              })()}
            </Suspense>

            <BookmarkGrid>
              {filteredBookmarks.map((bookmark) => (
                <BookmarkCard
                  key={bookmark.id}
                  bookmark={{
                    id: bookmark.id,
                    url: bookmark.url,
                    title: bookmark.title,
                    description: bookmark.description,
                    category: bookmark.category
                      ? {
                          id: bookmark.category.id.toString(),
                          name: bookmark.category.name,
                          color: bookmark.category.color || undefined,
                          icon: bookmark.category.icon || undefined,
                        }
                      : undefined,
                    favicon: bookmark.favicon,
                    overview: bookmark.overview,
                    ogImage: bookmark.ogImage,
                    isArchived: bookmark.isArchived,
                    isFavorite: bookmark.isFavorite,
                    slug: bookmark.slug,
                  }}
                  initialSaved={savedIds.includes(Number(bookmark.id))}
                />
              ))}
            </BookmarkGrid>

            {filteredBookmarks.length === 0 && (
              <div className="py-8 text-center text-gray-500">
                No bookmarks found
                {searchParams.search && ` matching "${searchParams.search}"`}
                {searchParams.category &&
                  ` in category "${categories.find((c) => c.id.toString() === searchParams.category)?.name}"`}
              </div>
            )}
          </div>
        </Container>
      </Section>
    </Main>
  );
}
