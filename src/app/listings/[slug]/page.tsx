import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { BookmarkButton } from "@/components/BookmarkButton";
import { ListingCard } from "@/components/ListingCard";
import { ReviewSection } from "@/components/ReviewSection";
import { StickyListingBar } from "@/components/StickyListingBar";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatListingType } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Ephemeral, per-process view throttle: count at most one view per
 * (listing, visitor IP) per minute, so a refresh loop or script cannot inflate
 * the "popular" ranking or Pro analytics. Server components cannot set
 * cookies, so the visitor key is the forwarded IP with a local fallback. Swap
 * for a shared store (e.g. Redis) when the app runs on multiple instances.
 */
const VIEW_INTERVAL_MS = 60_000;
const globalForViews = globalThis as unknown as {
  lastCountedView?: Map<string, number>;
};
const lastCountedView = (globalForViews.lastCountedView ??= new Map<string, number>());

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ListingDetailPageProps) {
  const { slug } = await params;
  const listing = await prisma.listing.findUnique({
    where: { slug },
    select: { title: true, tagline: true },
  });
  if (!listing) return { title: "Listing Not Found" };
  return {
    title: listing.title,
    description: listing.tagline,
  };
}

export default async function ListingDetailPage({ params }: ListingDetailPageProps) {
  const { slug } = await params;
  const session = await getSession();
  const currentUserId = session?.user?.id || null;

  const listing = await prisma.listing.findUnique({
    where: { slug },
    include: {
      category: true,
      tags: true,
      owner: { select: { id: true, name: true } },
      reviews: {
        where: { status: "VISIBLE" },
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!listing) {
    notFound();
  }

  const isOwner = currentUserId === listing.ownerId;
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "ADMIN";
  if (listing.status !== "APPROVED" && !isOwner && !isAdmin) {
    notFound();
  }

  const forwardedFor =
    (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const viewKey = `${listing.id}:${forwardedFor}`;
  const now = Date.now();
  const lastCounted = lastCountedView.get(viewKey) ?? 0;

  if (now - lastCounted > VIEW_INTERVAL_MS) {
    lastCountedView.set(viewKey, now);

    // Opportunistic cleanup so the map cannot grow unbounded.
    if (lastCountedView.size > 10_000) {
      for (const [key, countedAt] of lastCountedView) {
        if (now - countedAt > VIEW_INTERVAL_MS) {
          lastCountedView.delete(key);
        }
      }
    }

    await prisma.listing.update({
      where: { id: listing.id },
      data: { viewsCount: { increment: 1 } },
    });
  }

  const [bookmarkRecord, relatedListings, featuredSidebar] = await Promise.all([
    currentUserId
      ? prisma.bookmark.findUnique({
          where: {
            userId_listingId: {
              userId: currentUserId,
              listingId: listing.id,
            },
          },
        })
      : null,
    prisma.listing.findMany({
      where: {
        status: "APPROVED",
        categoryId: listing.categoryId,
        id: { not: listing.id },
      },
      include: {
        category: { select: { name: true, slug: true } },
        reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
      },
      take: 3,
    }),
    prisma.listing.findMany({
      where: { status: "APPROVED", isFeatured: true, id: { not: listing.id } },
      select: { id: true, slug: true, title: true, websiteUrl: true },
      take: 4,
    }),
  ]);

  const avgRating =
    listing.reviews.length > 0
      ? (
          listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length
        ).toFixed(1)
      : null;

  const fullLocation = [
    listing.address,
    listing.city,
    listing.state,
    listing.country,
  ]
    .filter(Boolean)
    .join(", ");

  const domainLabel = listing.websiteUrl
    ? listing.websiteUrl.replace(/^https?:\/\/(www\.)?/, "").split("/")[0]
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": listing.type === "SAAS" ? "SoftwareApplication" : "LocalBusiness",
    name: listing.title,
    description: listing.tagline,
    url: listing.websiteUrl || undefined,
    ...(avgRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: listing.reviews.length,
          },
        }
      : {}),
  };

  return (
    <>
      <StickyListingBar
        title={listing.title}
        logoUrl={listing.logoUrl}
        websiteUrl={listing.websiteUrl}
        isFeatured={listing.isFeatured}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
          <Link href="/" className="hover:text-[var(--foreground)]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/directory" className="hover:text-[var(--foreground)]">
            Directory
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href={`/categories/${listing.category.slug}`}
            className="hover:text-[var(--foreground)]"
          >
            {listing.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[var(--foreground)]">{listing.title}</span>
        </nav>

        {listing.status !== "APPROVED" && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-600 dark:text-amber-300">
            Preview Mode: This listing is currently <strong>{listing.status}</strong> and is only visible to you and administrators.
          </div>
        )}

        {/* Header Row */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
          <div className="flex min-w-0 items-center gap-4">
            {listing.logoUrl ? (
              <img
                src={listing.logoUrl}
                alt={listing.title}
                className="h-14 w-14 shrink-0 rounded-xl border border-[var(--border)] object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] font-display text-lg font-bold text-[var(--foreground)]">
                {listing.title.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
                  {listing.title}
                </h1>
                {listing.isFeatured && (
                  <BadgeCheck
                    aria-label="Featured verified"
                    className="h-5 w-5 shrink-0 fill-amber-400/20 text-amber-500"
                  />
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">{listing.tagline}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <BookmarkButton
              listingId={listing.id}
              initialBookmarked={Boolean(bookmarkRecord)}
              isAuthenticated={Boolean(currentUserId)}
            />
            {listing.websiteUrl && (
              <a
                href={listing.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
              >
                Visit {listing.title.split(" ")[0]}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Main Left Column (2/3) */}
          <div className="space-y-6 lg:col-span-8">
            {listing.coverImageUrl && (
              <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5">
                <img
                  src={listing.coverImageUrl}
                  alt={`${listing.title} cover`}
                  className="aspect-[16/9] w-full rounded-lg object-cover dark:opacity-90"
                />
              </div>
            )}

            <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
              <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
                Overview
              </h2>
              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--muted-foreground)]">
                {listing.description}
              </div>

              {listing.tags.length > 0 && (
                <p className="mt-6 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
                  <span className="font-medium text-[var(--foreground)]">Topics: </span>
                  {listing.tags.map((tag) => tag.name).join(" · ")}
                </p>
              )}
            </div>

            <ReviewSection
              listingId={listing.id}
              reviews={listing.reviews}
              currentUserId={currentUserId}
              isOwner={isOwner}
            />
          </div>

          {/* Right Sidebar (1/3) with Leader-Line Details */}
          <aside className="min-w-0 space-y-5 lg:col-span-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5 space-y-3.5">
              <h2 className="text-xs font-semibold text-[var(--foreground)]">
                Details
              </h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[var(--muted-foreground)]">Type</span>
                  <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                  <span className="shrink-0 font-medium text-[var(--foreground)]">
                    {formatListingType(listing.type)}
                  </span>
                </div>

                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[var(--muted-foreground)]">Category</span>
                  <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                  <Link
                    href={`/categories/${listing.category.slug}`}
                    className="truncate font-medium text-[var(--foreground)] hover:text-[var(--primary)]"
                  >
                    {listing.category.name}
                  </Link>
                </div>

                {domainLabel && listing.websiteUrl && (
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1 text-[var(--muted-foreground)]">
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      Website
                    </span>
                    <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                    <a
                      href={listing.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="max-w-[55%] truncate font-mono text-[11px] text-[var(--primary)] hover:underline"
                    >
                      {domainLabel}
                    </a>
                  </div>
                )}

                {listing.pricingModel && (
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-[var(--muted-foreground)]">Pricing</span>
                    <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                    <span className="truncate font-mono text-[11px] text-[var(--foreground)]">
                      {listing.pricingModel}
                    </span>
                  </div>
                )}

                {avgRating && (
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1 text-[var(--muted-foreground)]">
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      Rating
                    </span>
                    <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                    <span className="shrink-0 font-medium tabular-nums text-[var(--foreground)]">
                      {avgRating} / 5 ({listing.reviews.length})
                    </span>
                  </div>
                )}

                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[var(--muted-foreground)]">Views</span>
                  <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--foreground)]">
                    {listing.viewsCount.toLocaleString()}
                  </span>
                </div>

                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[var(--muted-foreground)]">Published</span>
                  <span className="h-px flex-1 border-b border-dotted border-[var(--border)]" />
                  <span className="shrink-0 text-[var(--foreground)]">
                    {formatDate(listing.publishedAt || listing.createdAt)}
                  </span>
                </div>
              </div>

              {(fullLocation || listing.email || listing.phone) && (
                <div className="space-y-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted-foreground)]">
                  {fullLocation && (
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{fullLocation}</span>
                    </div>
                  )}
                  {listing.email && (
                    <div className="flex min-w-0 items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <a
                        href={`mailto:${listing.email}`}
                        className="truncate hover:text-[var(--foreground)]"
                      >
                        {listing.email}
                      </a>
                    </div>
                  )}
                  {listing.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <a
                        href={`tel:${listing.phone}`}
                        className="hover:text-[var(--foreground)]"
                      >
                        {listing.phone}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>

            {featuredSidebar.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5 space-y-3">
                <h2 className="text-xs font-semibold text-[var(--foreground)]">
                  Featured
                </h2>
                <div className="space-y-2.5 text-xs">
                  {featuredSidebar.map((item) => (
                    <Link
                      key={item.id}
                      href={`/listings/${item.slug}`}
                      className="flex min-w-0 items-center gap-2 text-[var(--foreground)] hover:text-[var(--primary)]"
                    >
                      <span className="truncate font-medium">{item.title}</span>
                      <span className="h-px min-w-3 flex-1 border-b border-dotted border-[var(--border)]" />
                      <span className="max-w-[50%] shrink-0 truncate font-mono text-[11px] text-[var(--muted-foreground)]">
                        {item.websiteUrl
                          ? item.websiteUrl
                              .replace(/^https?:\/\/(www\.)?/, "")
                              .split("/")[0]
                          : "View"}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
              <h3 className="font-display text-sm font-semibold text-[var(--foreground)]">
                Own this listing?
              </h3>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                Pin your listing to the top of search results and homepage Featured slots for 30 days.
              </p>
              <Link
                href={isOwner ? "/dashboard/billing" : "/pricing"}
                className="inline-flex h-9 items-center rounded-lg bg-[var(--contrast)] px-3.5 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Upgrade Listing
              </Link>
            </div>
          </aside>
        </div>

        {relatedListings.length > 0 && (
          <section className="mt-14 border-t border-[var(--border)] pt-10 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">
              More in {listing.category.name}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedListings.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
