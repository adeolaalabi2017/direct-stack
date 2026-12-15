import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function BookmarksPage() {
  const user = await requireUser();

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: user.id },
    include: {
      listing: {
        include: {
          category: { select: { name: true, slug: true } },
          reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Saved Bookmarks
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Tools, businesses, and services you&apos;ve saved for quick access.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">No bookmarks saved yet.</p>
          <Link
            href="/directory"
            className="mt-4 inline-block rounded-lg bg-[var(--contrast)] px-4 py-2 text-xs font-semibold text-[var(--contrast-foreground)]"
          >
            Browse Directory
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {bookmarks.map((bm) => (
            <ListingCard key={bm.listingId} listing={bm.listing} />
          ))}
        </div>
      )}
    </div>
  );
}
