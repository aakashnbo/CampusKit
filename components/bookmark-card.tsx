"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Star, Archive, ExternalLink, Bookmark, BookmarkPlus } from "lucide-react";
import { Button } from "./ui/button";
import Image from "next/image";

interface BookmarkCardProps {
  bookmark: {
    id: number;
    url: string;
    title: string;
    description?: string | null;
    category?: {
      id: string;
      name: string;
      color?: string;
      icon?: string;
    };
    favicon?: string | null;
    overview?: string | null;
    ogImage?: string | null;
    isArchived: boolean;
    isFavorite: boolean;
    slug: string;
  };
  initialSaved?: boolean;
}

export const BookmarkCard = ({ bookmark, initialSaved = false }: BookmarkCardProps) => {
  const detailsUrl = `/${bookmark.slug}`;
  const externalUrl = bookmark.url;
  const [imgError, setImgError] = useState(false);
  const [saved, setSaved] = useState(initialSaved);

  return (
    <div
      className={cn(
        "not-prose",
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card",
        "transition-all duration-300 hover:shadow-xl",
        "hover:ring-2 hover:ring-accent/60 hover:ring-offset-2",
        bookmark.isArchived && "opacity-75 hover:opacity-100",
      )}
    >
      {/* Status Indicators */}
      <div className="absolute right-3 top-3 z-10 flex gap-1.5">
        {bookmark.isFavorite && (
          <Badge
            variant="secondary"
            className="bg-yellow-500/10 text-yellow-500 backdrop-blur-sm"
          >
            <Star className="h-3 w-3" aria-label="Favorite bookmark" />
          </Badge>
        )}
        {bookmark.isArchived && (
          <Badge
            variant="secondary"
            className="bg-gray-500/10 text-gray-500 backdrop-blur-sm"
          >
            <Archive className="h-3 w-3" aria-label="Archived bookmark" />
          </Badge>
        )}
      </div>

      {/* Preview Image Container */}
      <Link
        href={detailsUrl}
        className="relative aspect-video w-full overflow-hidden border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label={`View details for ${bookmark.title}`}
      >
        {bookmark.ogImage && !imgError ? (
          <div className="relative h-full w-full">
            <Image
              src={bookmark.ogImage.startsWith("http") ? `/api/og?url=${encodeURIComponent(bookmark.ogImage)}` : bookmark.ogImage}
              alt="Open Graph preview"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>
        ) : (
          <div className="relative h-full w-full">
            <Image
              src="/api/og"
              alt="Placeholder preview"
              fill
              className="object-cover"
              priority={false}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>
        )}
      </Link>

      {/* Content Section */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title and Description */}
        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold leading-tight tracking-tight">
              {bookmark.title}
            </h2>
            {saved && (
              <Badge
                variant="secondary"
                className="bg-green-500/10 text-green-600"
              >
                Saved
              </Badge>
            )}
          </div>
          {bookmark.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {bookmark.description}
            </p>
          )}
        </div>

        {/* Bottom Section */}
        <div className="space-y-3 pt-4">
          {/* Category and Site Info */}
          <div className="flex items-center gap-2">
            {bookmark.favicon ? (
              <Image
                src={bookmark.favicon}
                alt="Site favicon"
                width={16}
                height={16}
                className="h-4 w-4 rounded"
              />
            ) : (
              <Bookmark className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            )}
            {bookmark.category && (
              <Badge
                style={{
                  backgroundColor:
                    bookmark.category.color || "hsl(var(--primary))",
                  color: "white",
                }}
                className="w-fit transition-transform hover:scale-105"
              >
                {bookmark.category.icon} {bookmark.category.name}
              </Badge>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button
              variant={saved ? "secondary" : "outline"}
              size="sm"
              className="group/link w-full font-medium"
              onClick={async () => {
                try {
                  if (!saved) {
                    const res = await fetch("/api/student/saved", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ bookmarkId: bookmark.id }),
                    });
                    if (res.status === 401) {
                      window.location.href = "/student/login";
                      return;
                    }
                    if (res.ok) setSaved(true);
                  } else {
                    const res = await fetch("/api/student/saved", {
                      method: "DELETE",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ bookmarkId: bookmark.id }),
                    });
                    if (res.status === 401) {
                      window.location.href = "/student/login";
                      return;
                    }
                    if (res.ok) setSaved(false);
                  }
                } catch {}
              }}
            >
              <span className="inline-flex items-center">
                {saved ? "Saved" : "Save"} <BookmarkPlus className="ml-2 h-3 w-3" />
              </span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="w-full font-medium"
              asChild
            >
              <Link href={detailsUrl}>View Details</Link>
            </Button>
          </div>
          <div className="pt-2">
            <Button variant="outline" size="sm" className="w-full font-medium" asChild>
              <Link href={externalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center">
                Visit Site
                <ExternalLink className="ml-2 h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
