import { notFound } from "next/navigation";
import { ListingForm } from "@/components/ListingForm";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [listing, categories] = await Promise.all([
    prisma.listing.findUnique({
      where: { id },
      include: { tags: { select: { name: true } } },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, type: true },
    }),
  ]);

  if (!listing || (listing.ownerId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Edit {listing.title}
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Update your listing details or resubmit after addressing reviewer feedback.
        </p>
      </div>

      <ListingForm categories={categories} initialData={listing} />
    </div>
  );
}
