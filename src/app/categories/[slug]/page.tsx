import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ListingCard } from "@/components/ListingCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Category Not Found" };
  return {
    title: category.name,
    description: category.description || `Browse verified ${category.name} listings.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      listings: {
        where: { status: "APPROVED" },
        include: {
          category: { select: { name: true, slug: true } },
          reviews: { where: { status: "VISIBLE" }, select: { rating: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      },
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Categories
      </Link>

      <div className="mt-4 border-b border-[var(--border)] pb-6">
        <h1 className="font-display text-3xl font-bold text-[var(--foreground)]">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
            {category.description}
          </p>
        )}
      </div>

      {category.listings.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-[var(--border)] bg-[var(--card)] p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">
            No approved listings in {category.name} yet.
          </p>
          <Link
            href="/dashboard/listings/new"
            className="mt-4 inline-block rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)]"
          >
            Submit the first listing
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {category.listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
