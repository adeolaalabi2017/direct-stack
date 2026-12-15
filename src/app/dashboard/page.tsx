import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function DashboardOverviewPage() {
  const user = await requireUser();

  const [listings, bookmarksCount, paymentsCount] = await Promise.all([
    prisma.listing.findMany({
      where: { ownerId: user.id },
      include: { category: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.bookmark.count({ where: { userId: user.id } }),
    prisma.payment.count({ where: { userId: user.id, status: "COMPLETED" } }),
  ]);

  const approvedCount = listings.filter((l) => l.status === "APPROVED").length;
  const totalViews = listings.reduce((sum, l) => sum + l.viewsCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Manage your submissions, track profile views, and upgrade listings.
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

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Total Listings</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--foreground)]">
            {listings.length}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Live Approved</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-500">
            {approvedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Total Views</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--foreground)]">
            {totalViews.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Saved Bookmarks</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--foreground)]">
            {bookmarksCount}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
            Recent Listings
          </h2>
          <Link
            href="/dashboard/listings"
            className="text-xs font-medium text-[var(--primary)] hover:underline"
          >
            Manage all →
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="mt-5 rounded-lg border border-dashed border-[var(--border)] bg-[var(--card)] p-8 text-center">
            <p className="text-xs text-[var(--muted-foreground)]">
              You haven&apos;t submitted any listings yet.
            </p>
            <Link
              href="/dashboard/listings/new"
              className="mt-3 inline-block rounded-lg bg-[var(--contrast)] px-4 py-2 text-xs font-semibold text-[var(--contrast-foreground)]"
            >
              Create Your First Listing
            </Link>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[var(--border)]">
            {listings.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <Link
                    href={`/listings/${item.slug}`}
                    className="text-sm font-medium text-[var(--foreground)] hover:text-[var(--primary)]"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {item.category.name} · Updated {formatDate(item.updatedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)]">
                    {item.status}
                  </span>
                  <Link
                    href={`/dashboard/listings/${item.id}/edit`}
                    className="text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {paymentsCount > 0 && (
        <p className="text-xs text-[var(--muted-foreground)]">
          You have {paymentsCount} completed payment(s). View receipts in{" "}
          <Link
            href="/dashboard/billing"
            className="font-semibold text-[var(--primary)] hover:underline"
          >
            Billing
          </Link>
          .
        </p>
      )}
    </div>
  );
}
