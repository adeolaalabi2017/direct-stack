import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredListings, latestListings, categories, totalApproved, totalCategories] =
    await Promise.all([
      prisma.listing.findMany({
        where: { status: "APPROVED", isFeatured: true },
        include: {
          category: { select: { name: true, slug: true } },
          reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
        },
        orderBy: [{ publishedAt: "desc" }],
        take: 3,
      }),
      prisma.listing.findMany({
        where: { status: "APPROVED" },
        include: {
          category: { select: { name: true, slug: true } },
          reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 9,
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          _count: {
            select: { listings: { where: { status: "APPROVED" } } },
          },
        },
      }),
      prisma.listing.count({ where: { status: "APPROVED" } }),
      prisma.category.count(),
    ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-14">
      {/* Top Announcement Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-xs">
        <p className="text-[var(--muted-foreground)]">
          <strong className="font-semibold text-[var(--foreground)]">
            Featured placements open
          </strong>
          , put your SaaS, agency, or local service in front of active buyers.
        </p>

        <Link
          href="/pricing"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-[var(--foreground)] hover:text-[var(--primary)]"
        >
          See Featured placements <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>

      {/* Left-Aligned Hero */}
      <section className="max-w-3xl space-y-5 pt-2">
        <h1 className="font-display text-4xl font-bold text-[var(--foreground)] sm:text-5xl">
          Discover vetted tools, agencies, and local specialists
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)]">
          Compare {totalApproved} verified SaaS products, B2B companies, and local service providers, organized by category, pricing, and real community reviews.
        </p>

        {/* Inline Search Input Group */}
        <form
          action="/directory"
          method="GET"
          className="flex max-w-xl flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-2 focus-within:border-[var(--ring)] sm:flex-row sm:items-center sm:p-1.5"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 px-2">
            <Search className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
            <input
              type="text"
              name="q"
              aria-label="Search tools, agencies, or cities"
              placeholder="Search tools, agencies, cities..."
              className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
          >
            Search Directory
          </button>
        </form>
      </section>

      {/* Category Filter Row */}
      <section aria-label="Category filters" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/directory"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-semibold tabular-nums text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
          >
            All ({totalApproved})
          </Link>

          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-xs font-medium tabular-nums text-[var(--foreground)] transition hover:border-[var(--ring)] hover:bg-[var(--accent)]"
            >
              <span>{cat.name}</span>
              <span className="text-[var(--muted-foreground)]">({cat._count.listings})</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">
              Featured listings
            </h2>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              Get featured <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div
            className={
              featuredListings.length === 2
                ? "grid gap-4 sm:grid-cols-2"
                : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            }
          >
            {featuredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} showPreview />
            ))}
          </div>
        </section>
      )}

      {/* All Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[var(--foreground)]">
            All listings
          </h2>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            Browse categories <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latestListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* For Makers & Owners CTA */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
              Put your product or service in front of high-intent buyers
            </h2>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              Submit a free listing in minutes, track profile views in your dashboard, or upgrade to Featured for top placement across search and category pages.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/dashboard/listings/new"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--contrast)] px-4 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Submit a listing
              </Link>
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] px-4 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--ring)]"
              >
                View plans
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-5 lg:col-span-6">
            <div className="border-t border-[var(--border)] pt-3">
              <p className="font-display text-2xl font-bold tabular-nums text-[var(--foreground)]">
                {totalApproved}
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">Vetted listings</p>
            </div>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="font-display text-2xl font-bold tabular-nums text-[var(--foreground)]">
                {totalCategories}
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">Curated categories</p>
            </div>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="font-display text-2xl font-bold text-[var(--foreground)]">
                3 types
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                SaaS, B2B &amp; Local
              </p>
            </div>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="font-display text-2xl font-bold text-[var(--foreground)]">
                &lt; 24h
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Priority review SLA
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
