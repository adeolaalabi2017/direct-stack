import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatListingType } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Categories",
  description: "Explore directory categories across SaaS tools, B2B businesses, and local services.",
};

export default async function CategoriesIndexPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      listings: {
        where: { status: "APPROVED" },
        select: { id: true, title: true, logoUrl: true },
        take: 4,
      },
      _count: {
        select: { listings: { where: { status: "APPROVED" } } },
      },
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-[var(--foreground)]">
          Browse Categories
        </h1>
        <p className="max-w-2xl text-sm text-[var(--muted-foreground)]">
          Explore curated collections of software tools, agencies, and local service specialists.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = cat._count.listings;
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] transition hover:border-[var(--ring)] hover:bg-[var(--accent)]/40"
            >
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
                    {cat.name}
                  </h2>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 -translate-x-1 text-[var(--muted-foreground)] opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </div>

                {cat.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {cat.description}
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {cat.listings.length > 0 ? (
                      cat.listings.map((item) =>
                        item.logoUrl ? (
                          <img
                            key={item.id}
                            src={item.logoUrl}
                            alt={item.title}
                            className="h-7 w-7 rounded-full border-2 border-[var(--panel)] object-cover"
                          />
                        ) : (
                          <span
                            key={item.id}
                            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--panel)] bg-[var(--card)] font-mono text-[10px] font-bold text-[var(--foreground)]"
                          >
                            {item.title.slice(0, 1).toUpperCase()}
                          </span>
                        )
                      )
                    ) : (
                      <span className="text-xs text-[var(--muted-foreground)]">
                        Open for submissions
                      </span>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]">
                    View listings <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--card)]/50 px-5 py-2.5 text-xs text-[var(--muted-foreground)]">
                <span>{cat.type ? formatListingType(cat.type) : "All Types"}</span>
                <span className="tabular-nums">
                  {count} {count === 1 ? "listing" : "listings"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
