import Link from "next/link";
import { ModerationActions } from "@/components/admin/AdminControls";
import { prisma } from "@/lib/prisma";
import { formatDate, formatListingType } from "@/lib/utils";

export default async function ModerationQueuePage() {
  const pendingListings = await prisma.listing.findMany({
    where: { status: "PENDING" },
    include: {
      category: { select: { name: true } },
      owner: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Moderation Queue ({pendingListings.length})
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Review newly submitted or updated listings before publishing to the live directory.
        </p>
      </div>

      {pendingListings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">
            All caught up! No listings are waiting for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pendingListings.map((item) => (
            <div
              key={item.id}
              className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/listings/${item.slug}`}
                      className="font-display text-base font-bold text-[var(--foreground)] hover:text-[var(--primary)]"
                    >
                      {item.title}
                    </Link>
                    <span className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)]">
                      {formatListingType(item.type)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {item.category.name} · Submitted by {item.owner.name} ({item.owner.email}) on{" "}
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                {item.websiteUrl && (
                  <a
                    href={item.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    {item.websiteUrl} ↗
                  </a>
                )}
              </div>

              <p className="text-sm font-medium text-[var(--foreground)]">{item.tagline}</p>
              <p className="line-clamp-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {item.description}
              </p>

              <ModerationActions listingId={item.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
