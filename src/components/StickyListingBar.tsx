"use client";

import { BadgeCheck, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";

interface StickyListingBarProps {
  title: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  isFeatured: boolean;
}

export function StickyListingBar({
  title,
  logoUrl,
  websiteUrl,
  isFeatured,
}: StickyListingBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 260);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 top-14 z-30 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 min-w-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={title}
              className="h-7 w-7 shrink-0 rounded-md border border-[var(--border)] object-cover"
            />
          ) : (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--card)] font-display text-xs font-bold">
              {title.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span className="truncate font-display text-sm font-semibold text-[var(--foreground)]">
            {title}
          </span>
          {isFeatured && (
            <BadgeCheck className="h-4 w-4 shrink-0 fill-amber-400/20 text-amber-500" />
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {websiteUrl && (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
            >
              <span>Visit {title.split(" ")[0]}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
