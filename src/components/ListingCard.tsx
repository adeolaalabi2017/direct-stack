import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { formatListingType } from "@/lib/utils";

export interface ListingCardData {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  type: "BUSINESS" | "SAAS" | "SERVICE";
  logoUrl: string | null;
  coverImageUrl?: string | null;
  pricingModel: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  isFeatured: boolean;
  publishedAt?: Date | string | null;
  createdAt?: Date | string;
  category: { name: string; slug: string };
  reviews?: { rating: number }[];
}

export function ListingCard({
  listing,
  showPreview = false,
}: {
  listing: ListingCardData;
  showPreview?: boolean;
}) {
  const reviews = listing.reviews ?? [];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const locationText = [listing.city, listing.state].filter(Boolean).join(", ");

  const created = listing.publishedAt || listing.createdAt;
  const isNew =
    created && Date.now() - new Date(created).getTime() < 14 * 24 * 60 * 60 * 1000;

  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] transition duration-150 hover:border-[var(--ring)] hover:bg-[var(--accent)]/40"
    >
      <div className="flex-1">
        {showPreview && listing.coverImageUrl && (
          <div className="aspect-[2/1] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--card)]">
            <img
              src={listing.coverImageUrl}
              alt={`${listing.title} preview`}
              className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02] dark:opacity-90"
            />
          </div>
        )}

        <div className="p-4">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-3">
              {listing.logoUrl ? (
                <img
                  src={listing.logoUrl}
                  alt={listing.title}
                  className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] font-display text-sm font-bold text-[var(--foreground)]">
                  {listing.title.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate font-display text-sm font-semibold text-[var(--foreground)]">
                    {listing.title}
                  </h3>
                  {listing.isFeatured && (
                    <BadgeCheck
                      aria-label="Featured verified"
                      className="h-4 w-4 shrink-0 fill-amber-400/20 text-amber-500"
                    />
                  )}
                </div>
                {locationText ? (
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[var(--muted-foreground)]">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{locationText}</span>
                  </p>
                ) : (
                  <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                    {listing.pricingModel || formatListingType(listing.type)}
                  </p>
                )}
              </div>
            </div>

            <ArrowRight
              aria-hidden="true"
              className="mt-1 h-4 w-4 shrink-0 -translate-x-1 text-[var(--muted-foreground)] opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
            />
          </div>

          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
            {listing.tagline}
          </p>
        </div>
      </div>

      {/* Bottom Metadata Strip */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--card)]/50 px-4 py-2.5 text-xs text-[var(--muted-foreground)]">
        <span className="truncate">
          {listing.category.name} · {formatListingType(listing.type)}
        </span>

        <div className="flex shrink-0 items-center gap-2">
          {avgRating && (
            <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[var(--foreground)]">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
              {avgRating}
            </span>
          )}
          {listing.isFeatured ? (
            <span className="font-medium text-amber-600 dark:text-amber-400">
              Featured
            </span>
          ) : isNew ? (
            <span className="font-medium text-[var(--primary)]">
              New
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
