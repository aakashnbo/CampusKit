import { db } from "@/db/client";
import { bookmarks, categories, savedBookmarks } from "@/db/schema";
import { eq } from "drizzle-orm";

export type Bookmark = typeof bookmarks.$inferSelect;
export type Category = typeof categories.$inferSelect;

export async function getAllBookmarks(): Promise<(Bookmark & { category: Category | null })[]> {
  const results = await db
    .select({
      bookmarks: {
        id: bookmarks.id,
        url: bookmarks.url,
        title: bookmarks.title,
        slug: bookmarks.slug,
        description: bookmarks.description,
        categoryId: bookmarks.categoryId,
        tags: bookmarks.tags,
        favicon: bookmarks.favicon,
        screenshot: bookmarks.screenshot,
        overview: bookmarks.overview,
        ogImage: bookmarks.ogImage,
        ogTitle: bookmarks.ogTitle,
        ogDescription: bookmarks.ogDescription,
        createdAt: bookmarks.createdAt,
        updatedAt: bookmarks.updatedAt,
        lastVisited: bookmarks.lastVisited,
        notes: bookmarks.notes,
        isArchived: bookmarks.isArchived,
        isFavorite: bookmarks.isFavorite,
        search_results: bookmarks.search_results,
      },
      categories,
    })
    .from(bookmarks)
    .leftJoin(categories, eq(bookmarks.categoryId, categories.id));
  return results.map((row) => ({
    ...row.bookmarks,
    category: row.categories,
  }));
}

export async function getAllCategories(): Promise<Category[]> {
  return await db.select().from(categories);
}

export async function getBookmarkById(id: number): Promise<(Bookmark & { category: Category | null }) | null> {
  const results = await db
    .select({
      bookmarks: {
        id: bookmarks.id,
        url: bookmarks.url,
        title: bookmarks.title,
        slug: bookmarks.slug,
        description: bookmarks.description,
        categoryId: bookmarks.categoryId,
        tags: bookmarks.tags,
        favicon: bookmarks.favicon,
        screenshot: bookmarks.screenshot,
        overview: bookmarks.overview,
        ogImage: bookmarks.ogImage,
        ogTitle: bookmarks.ogTitle,
        ogDescription: bookmarks.ogDescription,
        createdAt: bookmarks.createdAt,
        updatedAt: bookmarks.updatedAt,
        lastVisited: bookmarks.lastVisited,
        notes: bookmarks.notes,
        isArchived: bookmarks.isArchived,
        isFavorite: bookmarks.isFavorite,
        search_results: bookmarks.search_results,
      },
      categories,
    })
    .from(bookmarks)
    .leftJoin(categories, eq(bookmarks.categoryId, categories.id))
    .where(eq(bookmarks.id, id))
    .limit(1);
  
  if (results.length === 0) {
    return null;
  }

  return {
    ...results[0].bookmarks,
    category: results[0].categories,
  };
}

export async function getBookmarkBySlug(slug: string): Promise<(Bookmark & { category: Category | null }) | null> {
  const results = await db
    .select({
      bookmarks: {
        id: bookmarks.id,
        url: bookmarks.url,
        title: bookmarks.title,
        slug: bookmarks.slug,
        description: bookmarks.description,
        categoryId: bookmarks.categoryId,
        tags: bookmarks.tags,
        favicon: bookmarks.favicon,
        screenshot: bookmarks.screenshot,
        overview: bookmarks.overview,
        ogImage: bookmarks.ogImage,
        ogTitle: bookmarks.ogTitle,
        ogDescription: bookmarks.ogDescription,
        eligibility: bookmarks.eligibility,
        claimMethod: bookmarks.claimMethod,
        claimUrl: bookmarks.claimUrl,
        institutionVerificationRequired: bookmarks.institutionVerificationRequired,
        isCompletelyFree: bookmarks.isCompletelyFree,
        benefits: bookmarks.benefits,
        region: bookmarks.region,
        expiryInfo: bookmarks.expiryInfo,
        ownerOrg: bookmarks.ownerOrg,
        contactEmail: bookmarks.contactEmail,
        verificationDocsRequired: bookmarks.verificationDocsRequired,
        provider: bookmarks.provider,
        status: bookmarks.status,
        createdAt: bookmarks.createdAt,
        updatedAt: bookmarks.updatedAt,
        lastVisited: bookmarks.lastVisited,
        notes: bookmarks.notes,
        isArchived: bookmarks.isArchived,
        isFavorite: bookmarks.isFavorite,
        search_results: bookmarks.search_results,
      },
      categories,
    })
    .from(bookmarks)
    .leftJoin(categories, eq(bookmarks.categoryId, categories.id))
    .where(eq(bookmarks.slug, slug))
    .limit(1);
  
  if (results.length === 0) {
    return null;
  }

  return {
    ...results[0].bookmarks,
    category: results[0].categories,
  };
}

export async function getSavedBookmarksByStudent(studentId: number): Promise<Bookmark[]> {
  const rows = await db
    .select({
      id: bookmarks.id,
      url: bookmarks.url,
      title: bookmarks.title,
      slug: bookmarks.slug,
      description: bookmarks.description,
      categoryId: bookmarks.categoryId,
      tags: bookmarks.tags,
      favicon: bookmarks.favicon,
      screenshot: bookmarks.screenshot,
      overview: bookmarks.overview,
      ogImage: bookmarks.ogImage,
      ogTitle: bookmarks.ogTitle,
      ogDescription: bookmarks.ogDescription,
      createdAt: bookmarks.createdAt,
      updatedAt: bookmarks.updatedAt,
      lastVisited: bookmarks.lastVisited,
      notes: bookmarks.notes,
      isArchived: bookmarks.isArchived,
      isFavorite: bookmarks.isFavorite,
      search_results: bookmarks.search_results,
    })
    .from(savedBookmarks)
    .leftJoin(bookmarks, eq(savedBookmarks.bookmarkId, bookmarks.id))
    .where(eq(savedBookmarks.studentId, studentId));
  return rows as unknown as Bookmark[];
}

export async function getSavedBookmarkIdsByStudent(studentId: number): Promise<number[]> {
  const rows = await db
    .select({ bookmarkId: savedBookmarks.bookmarkId })
    .from(savedBookmarks)
    .where(eq(savedBookmarks.studentId, studentId));
  return rows.map((r: any) => Number(r.bookmarkId)).filter((n) => !Number.isNaN(n));
}
