"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Compass,
  FolderTree,
  Layers,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useTheme } from "@/components/ThemeProvider";

export function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const closePalette = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            requestAnimationFrame(() => triggerRef.current?.focus());
            return false;
          }
          return true;
        });
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        closePalette();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closePalette]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  function navigateTo(href: string) {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    router.push(href);
  }

  const quickLinks = useMemo(
    () => [
      { label: "Browse all listings", href: "/directory", icon: Compass, hint: "Directory" },
      { label: "Browse categories", href: "/categories", icon: FolderTree, hint: "Categories" },
      { label: "SaaS & software tools", href: "/directory?type=SAAS", icon: Layers, hint: "Type" },
      { label: "B2B businesses & agencies", href: "/directory?type=BUSINESS", icon: Building2, hint: "Type" },
      { label: "Local service providers", href: "/directory?type=SERVICE", icon: Wrench, hint: "Type" },
      { label: "Submit a listing", href: "/dashboard/listings/new", icon: Plus, hint: "Action" },
      { label: "Featured & Pro pricing", href: "/pricing", icon: Sparkles, hint: "Plans" },
    ],
    []
  );

  const trimmedQuery = query.trim();

  const filteredLinks = useMemo(
    () =>
      trimmedQuery
        ? quickLinks.filter((item) =>
            item.label.toLowerCase().includes(trimmedQuery.toLowerCase())
          )
        : quickLinks,
    [quickLinks, trimmedQuery]
  );

  const actionItems = useMemo(() => {
    const items: { id: string; run: () => void }[] = [];
    if (trimmedQuery) {
      items.push({
        id: "search-query",
        run: () => navigateTo(`/directory?q=${encodeURIComponent(trimmedQuery)}`),
      });
    }
    for (const link of filteredLinks) {
      items.push({
        id: link.href,
        run: () => navigateTo(link.href),
      });
    }
    items.push({
      id: "toggle-theme",
      run: () => {
        toggleTheme();
        closePalette();
      },
    });
    return items;
  }, [trimmedQuery, filteredLinks, toggleTheme, closePalette]);

  useEffect(() => {
    setActiveIndex(0);
  }, [trimmedQuery]);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const target = actionItems[activeIndex];
    if (target) {
      target.run();
      return;
    }
    navigateTo(trimmedQuery ? `/directory?q=${encodeURIComponent(trimmedQuery)}` : "/directory");
  }

  function handleDialogKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (actionItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % actionItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + actionItems.length) % actionItems.length);
    }
  }

  const searchOffset = trimmedQuery ? 1 : 0;
  const themeIndex = searchOffset + filteredLinks.length;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open search command palette"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-2.5 text-xs text-[var(--muted-foreground)] transition hover:border-[var(--ring)] hover:text-[var(--foreground)]"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline pr-3">Search…</span>
        <kbd className="hidden sm:inline-flex items-center rounded border border-[var(--border)] bg-[var(--card)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--muted-foreground)]">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-xs"
          onClick={closePalette}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search directory"
            onKeyDown={handleDialogKeyDown}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2.5 border-b border-[var(--border)] px-3.5 py-3"
            >
              <Search className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search listings, categories, or commands"
                placeholder="Search listings, categories, or commands..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close search"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {trimmedQuery && (
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(0)}
                  onClick={() =>
                    navigateTo(`/directory?q=${encodeURIComponent(trimmedQuery)}`)
                  }
                  className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-[var(--foreground)] transition ${
                    activeIndex === 0 ? "bg-[var(--accent)]" : "hover:bg-[var(--accent)]"
                  }`}
                >
                  <span>Search directory for &ldquo;{trimmedQuery}&rdquo;</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]" aria-hidden="true" />
                </button>
              )}

              <p className="px-3 pt-1.5 pb-1 text-xs font-medium text-[var(--muted-foreground)]">
                Quick navigation
              </p>

              {filteredLinks.map((item, idx) => {
                const Icon = item.icon;
                const itemIndex = searchOffset + idx;
                const isActive = activeIndex === itemIndex;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onMouseEnter={() => setActiveIndex(itemIndex)}
                    onClick={() => navigateTo(item.href)}
                    className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--foreground)] transition ${
                      isActive ? "bg-[var(--accent)]" : "hover:bg-[var(--accent)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                      {item.hint}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onMouseEnter={() => setActiveIndex(themeIndex)}
                onClick={() => {
                  toggleTheme();
                  closePalette();
                }}
                className={`flex min-h-10 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--foreground)] transition ${
                  activeIndex === themeIndex ? "bg-[var(--accent)]" : "hover:bg-[var(--accent)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {resolvedTheme === "dark" ? (
                    <Sun className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                  )}
                  <span>
                    Switch to {resolvedTheme === "dark" ? "Light" : "Dark"} mode
                  </span>
                </span>
                <span className="font-mono text-[11px] text-[var(--muted-foreground)]">
                  Theme
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-[11px] text-[var(--muted-foreground)]">
              <span>↑↓ Navigate · ↵ Select</span>
              <span>Esc Close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
