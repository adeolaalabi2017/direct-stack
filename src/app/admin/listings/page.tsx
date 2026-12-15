import Link from "next/link";
import { DeleteListingButton } from "@/components/DeleteListingButton";
import { FeaturedToggleButton } from "@/components/admin/AdminControls";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function AdminListingsPage() {
  const listings = await prisma.listing.findMany({
    include: {
      category: { select: { name: true } },
      owner: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          All Listings ({listings.length})
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Manage status, toggle featured placement, or remove entries.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--card)] uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Views</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {listings.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3">
                  <Link
                    href={`/listings/${item.slug}`}
                    className="text-sm font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                  >
                    {item.title}
                  </Link>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    {item.category.name}
                  </p>
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{item.owner.name}</td>
                <td className="px-4 py-3">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[11px] font-medium text-[var(--foreground)]">
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">
                  {item.viewsCount}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {formatDate(item.updatedAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <FeaturedToggleButton
                      listingId={item.id}
                      isFeatured={item.isFeatured}
                    />
                    <Link
                      href={`/dashboard/listings/${item.id}/edit`}
                      className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)] hover:border-[var(--ring)]"
                    >
                      Edit
                    </Link>
                    <DeleteListingButton listingId={item.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
