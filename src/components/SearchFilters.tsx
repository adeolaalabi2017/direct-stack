"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

interface SearchFiltersProps {
  categories: { id: string; name: string; slug: string }[];
  basePath?: string;
}

export function SearchFilters({ categories, basePath = "/directory" }: SearchFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramQ = searchParams.get("q") || "";
  const paramType = searchParams.get("type") || "";
  const paramCategory = searchParams.get("category") || "";
  const paramSort = searchParams.get("sort") || "featured";

  const [query, setQuery] = useState(paramQ);
  const [type, setType] = useState(paramType);
  const [category, setCategory] = useState(paramCategory);
  const [sort, setSort] = useState(paramSort);

  useEffect(() => {
    setQuery(paramQ);
    setType(paramType);
    setCategory(paramCategory);
    setSort(paramSort);
  }, [paramQ, paramType, paramCategory, paramSort]);

  function applyFilters(next: {
    q?: string;
    type?: string;
    category?: string;
    sort?: string;
  }) {
    const params = new URLSearchParams();
    const qVal = next.q !== undefined ? next.q : query;
    const typeVal = next.type !== undefined ? next.type : type;
    const catVal = next.category !== undefined ? next.category : category;
    const sortVal = next.sort !== undefined ? next.sort : sort;

    if (qVal.trim()) params.set("q", qVal.trim());
    if (typeVal) params.set("type", typeVal);
    if (catVal) params.set("category", catVal);
    if (sortVal && sortVal !== "featured") params.set("sort", sortVal);

    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    applyFilters({});
  }

  function clearAll() {
    setQuery("");
    setType("");
    setCategory("");
    setSort("featured");
    router.push(basePath);
  }

  const hasActiveFilters = Boolean(query || type || category || sort !== "featured");

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4"
    >
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search listings"
            placeholder="Search tools, agencies, cities..."
            className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--panel)] pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)]"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              applyFilters({ type: e.target.value });
            }}
            aria-label="Filter by listing type"
            className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--ring)]"
          >
            <option value="">All Types</option>
            <option value="SAAS">SaaS &amp; Tools</option>
            <option value="BUSINESS">Businesses</option>
            <option value="SERVICE">Local Services</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              applyFilters({ category: e.target.value });
            }}
            aria-label="Filter by category"
            className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--ring)]"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              applyFilters({ sort: e.target.value });
            }}
            aria-label="Sort listings"
            className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-sm text-[var(--foreground)] focus:border-[var(--ring)]"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
        <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filter by directory type, category, or sort order</span>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
          <button
            type="submit"
            className="inline-flex h-9 items-center rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
          >
            Apply Search
          </button>
        </div>
      </div>
    </form>
  );
}
