import { ListingType, Prisma } from "@prisma/client";
import Link from "next/link";
import { Suspense } from "react";
import { ListingCard } from "@/components/ListingCard";
import { SearchFilters } from "@/components/SearchFilters";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Directory",
  description: "Search and filter verified SaaS tools, businesses, and local services.",
};

interface DirectoryPageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 12;

export default async function DirectoryPage({ searchParams }: DirectoryPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const typeParam = params.type as ListingType | undefined;
  const categorySlug = params.category || "";
  const sort = params.sort || "featured";
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.ListingWhereInput = {
    status: "APPROVED",
    ...(typeParam && ["BUSINESS", "SAAS", "SERVICE"].includes(typeParam)
      ? { type: typeParam }
      : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { tagline: { contains: q } },
            { description: { contains: q } },
            { city: { contains: q } },
            { country: { contains: q } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ListingOrderByWithRelationInput[] =
    sort === "newest"
      ? [{ publishedAt: "desc" }, { createdAt: "desc" }]
      : sort === "popular"
        ? [{ viewsCount: "desc" }, { publishedAt: "desc" }]
        : [{ isFeatured: "desc" }, { publishedAt: "desc" }];

  const [listings, totalCount, categories] = await Promise.all([
    prisma.listing.findMany({
      where,
      include: {
        category: { select: { name: true, slug: true } },
        reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
      },
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.listing.count({ where }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function pageHref(targetPage: number) {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (typeParam) sp.set("type", typeParam);
    if (categorySlug) sp.set("category", categorySlug);
    if (sort !== "featured") sp.set("sort", sort);
    sp.set("page", String(targetPage));
    return `/directory?${sp.toString()}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold text-[var(--foreground)]">
          Explore All Listings
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Showing {totalCount} verified {totalCount === 1 ? "listing" : "listings"}
          {q ? ` matching "${q}"` : ""}.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-28 rounded-xl border border-[var(--border)] bg-[var(--card)]" />
        }
      >
        <SearchFilters categories={categories} />
      </Suspense>

      {listings.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
            No listings matched your filters
          </h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Try clearing a filter or broadening your search terms.
          </p>
          <Link
            href="/directory"
            className="mt-4 inline-block rounded-lg bg-[var(--contrast)] px-4 py-2 text-xs font-semibold text-[var(--contrast-foreground)]"
          >
            Reset Directory
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {page > 1 && (
                <Link
                  href={pageHref(page - 1)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3.5 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]"
                >
                  Previous
                </Link>
              )}
              <span className="px-3 text-xs text-[var(--muted-foreground)]">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link
                  href={pageHref(page + 1)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3.5 py-2 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
