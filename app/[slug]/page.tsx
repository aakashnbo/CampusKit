// Next Imports
import { notFound } from "next/navigation";
import Link from "next/link";
import Balancer from "react-wrap-balancer";
import Image from "next/image";

// Database Imports
import { getBookmarkBySlug } from "@/lib/data";

// Component Imports
import { Section, Container } from "@/components/craft";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/back-button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Calendar, Bookmark } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// Metadata
import { Metadata, ResolvingMetadata } from "next";
import Markdown from "react-markdown";
import { ClaimSection } from "@/components/claim-section";
export const dynamic = "force-dynamic";

type Props = {
  params: { slug: string };
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const bookmark = await getBookmarkBySlug(params.slug);

  if (!bookmark) {
    notFound();
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: `${bookmark.title} | CampusKit`,
    description:
      bookmark.description ||
      bookmark.overview ||
      `A curated bookmark from CampusKit`,
    openGraph: {
      title: bookmark.title,
      description: bookmark.description || bookmark.overview || undefined,
      url: bookmark.url,
      images: [
        ...(bookmark.ogImage ? [bookmark.ogImage] : []),
        ...previousImages,
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: bookmark.title,
      description: bookmark.description || bookmark.overview || undefined,
      images: bookmark.ogImage ? [bookmark.ogImage] : [],
    },
  };
}

export default async function Page({ params }: Props) {
  const bookmark = await getBookmarkBySlug(params.slug);

  if (!bookmark) {
    notFound();
  }

  return (
    <Section>
      <Container className="max-w-6xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <BackButton />
          <div className="flex flex-wrap items-center gap-2">
            {bookmark.category && (
              <Badge
                style={{
                  backgroundColor:
                    bookmark.category.color || "hsl(var(--primary))",
                  color: "white",
                }}
                className="h-6 gap-1 px-2 text-sm"
              >
                {bookmark.category.icon} {bookmark.category.name}
              </Badge>
            )}
            <Button variant="outline" size="sm" asChild>
              <Link href={bookmark.url} target="_blank" rel="noopener noreferrer" className="group gap-2">
                Visit Website
                <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-muted">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] md:aspect-[21/9]">
            {bookmark.ogImage ? (
              <Image
                src={bookmark.ogImage.startsWith("http") ? `/api/og?url=${encodeURIComponent(bookmark.ogImage)}` : bookmark.ogImage}
                alt="Open Graph preview"
                fill
                sizes="(max-width: 768px) 100vw, 100vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Bookmark className="h-16 w-16 text-muted-foreground" aria-hidden="true" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="md:col-span-8 space-y-6">
            <div className="flex items-start gap-3">
              {bookmark.favicon ? (
                <div className="grid h-8 w-8 place-items-center overflow-hidden rounded-lg border bg-background">
                  <Image src={bookmark.favicon} alt="Site favicon" width={24} height={24} className="h-6 w-6" />
                </div>
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border bg-background p-1">
                  <Bookmark className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </div>
              )}
              <div className="space-y-2">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                  <Balancer>{bookmark.title}</Balancer>
                </h1>
                {bookmark.description && (
                  <p className="text-base md:text-lg text-muted-foreground">
                    <Balancer>{bookmark.description}</Balancer>
                  </p>
                )}
              </div>
            </div>

            {false && bookmark.overview && (
              <Card>
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                  <CardDescription>Key details about this perk or tool</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-gray max-w-none dark:prose-invert">
                    <Markdown>{bookmark.overview}</Markdown>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button asChild variant="secondary" className="w-full sm:w-auto">
                <Link href="/">Browse More</Link>
              </Button>
              <Button asChild className="w-full sm:w-auto">
                <Link href={bookmark.url} target="_blank" rel="noopener noreferrer" className="group gap-2">
                  Visit Website
                  <ExternalLink className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Overview & Details</CardTitle>
                <CardDescription>Key info and claiming</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {bookmark.overview && (
                  <div className="prose prose-gray max-w-none dark:prose-invert">
                    <Markdown
                      components={{
                        p: ({ children }) => <p className="my-4 leading-relaxed">{children}</p>,
                        a: ({ children, href }) => (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium underline decoration-accent decoration-2 underline-offset-2"
                          >
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {bookmark.overview}
                    </Markdown>
                  </div>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  {bookmark.provider && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Provider</span>
                      <div className="font-medium">{bookmark.provider}</div>
                    </div>
                  )}
                  {bookmark.category && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Category</span>
                      <div className="font-medium">{bookmark.category.name}</div>
                    </div>
                  )}
                  {bookmark.ownerOrg && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Resource Owner</span>
                      <div className="font-medium">{bookmark.ownerOrg}</div>
                    </div>
                  )}
                  <div className="text-sm">
                    <span className="text-muted-foreground">Student-only</span>
                    <div className="font-medium">{bookmark.isStudentOnly ? "Yes" : "No"}</div>
                  </div>
                  {bookmark.eligibility && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Eligibility</span>
                      <div className="font-medium">{bookmark.eligibility}</div>
                    </div>
                  )}
                  {bookmark.claimMethod && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Claim Method</span>
                      <div className="font-medium">{bookmark.claimMethod}</div>
                    </div>
                  )}
                  {bookmark.isCompletelyFree !== undefined && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Completely Free</span>
                      <div className="font-medium">{bookmark.isCompletelyFree ? "Yes" : "No"}</div>
                    </div>
                  )}
                  {bookmark.institutionVerificationRequired !== undefined && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Institution Verification Required</span>
                      <div className="font-medium">{bookmark.institutionVerificationRequired ? "Yes" : "No"}</div>
                    </div>
                  )}
                  {bookmark.region && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Country/Region</span>
                      <div className="font-medium">{bookmark.region}</div>
                    </div>
                  )}
                  {bookmark.expiryInfo && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Expiry / Renewal</span>
                      <div className="font-medium">{bookmark.expiryInfo}</div>
                    </div>
                  )}
                  {bookmark.contactEmail && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Contact</span>
                      <div className="font-medium">{bookmark.contactEmail}</div>
                    </div>
                  )}
                  {bookmark.verificationDocsRequired !== undefined && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Verification Docs Required</span>
                      <div className="font-medium">{bookmark.verificationDocsRequired ? "Yes" : "No"}</div>
                    </div>
                  )}
                  {bookmark.status && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <div className="font-medium">{bookmark.status}</div>
                    </div>
                  )}
                  {bookmark.benefits && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">What Students Get</span>
                      <div className="font-medium">{bookmark.benefits}</div>
                    </div>
                  )}
                  {bookmark.tags && (
                    <div className="text-sm sm:col-span-2">
                      <span className="text-muted-foreground">Tags</span>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {bookmark.tags.split(",").map((t) => (
                          <Badge key={t} variant="outline" className="px-2 py-0.5 text-xs">
                            {t.trim()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {bookmark.createdAt && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Added</span>
                    <div className="flex items-center gap-1.5 font-medium">
                      <Calendar className="h-4 w-4" />
                      <time dateTime={new Date(bookmark.createdAt).toISOString()}>
                        {new Date(bookmark.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                  </div>
                )}
                <div className="pt-2">
                  <ClaimSection
                    slug={bookmark.slug}
                    isStudentOnly={bookmark.isStudentOnly ?? true}
                    claimUrl={bookmark.claimUrl}
                    claimInstructions={bookmark.claimInstructions}
                    provider={bookmark.provider}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </Section>
  );
}
