import { ListingForm } from "@/components/ListingForm";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function NewListingPage() {
  await requireUser();
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, type: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Submit a New Listing
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Add your business, SaaS tool, or local service. Submitted listings enter our moderation queue.
        </p>
      </div>

      <ListingForm categories={categories} />
    </div>
  );
}
