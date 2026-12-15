import Link from "next/link";
import { ExternalLink, Pencil, Plus, Sparkles } from "lucide-react";
import { DeleteListingButton } from "@/components/DeleteListingButton";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatListingType } from "@/lib/utils";

export default async function MyListingsPage() {
  const user = await requireUser();

  const listings = await prisma.listing.findMany({
    where: { ownerId: user.id },
    include: { category: { select: { name: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
            My Listings
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Track moderation status, update details, or boost visibility.
          </p>
        </div>

        <Link
          href="/dashboard/listings/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">No listings created yet.</p>
          <Link
            href="/dashboard/listings/new"
            className="mt-4 inline-block rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)]"
          >
            Submit Your First Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-base font-bold text-[var(--foreground)]">
                      {item.title}
                    </h2>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        item.status === "APPROVED"
                          ? "bg-emerald-500/15 text-emerald-500"
                          : item.status === "REJECTED"
                            ? "bg-red-500/15 text-red-500"
                            : item.status === "PENDING"
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-[var(--card)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-500">
                        <Sparkles className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {formatListingType(item.type)} · {item.category.name} · {item.viewsCount} views · Updated {formatDate(item.updatedAt)}
                  </p>
                  <p className="mt-2 text-sm text-[var(--muted-foreground)]">{item.tagline}</p>

                  {item.status === "REJECTED" && item.rejectionReason && (
                    <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-500">
                      <strong>Moderation feedback:</strong> {item.rejectionReason}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/listings/${item.slug}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    href={`/dashboard/listings/${item.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <DeleteListingButton listingId={item.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
