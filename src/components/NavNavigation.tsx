"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "/directory", label: "Directory", type: null },
  { href: "/categories", label: "Categories", type: null },
  { href: "/directory?type=SAAS", label: "SaaS & Tools", type: "SAAS" },
  { href: "/directory?type=BUSINESS", label: "Businesses", type: "BUSINESS" },
  { href: "/directory?type=SERVICE", label: "Local Services", type: "SERVICE" },
  { href: "/pricing", label: "Pricing", type: null },
] as const;

function isNavLinkActive(
  href: string,
  type: string | null,
  pathname: string,
  currentType: string | null
): boolean {
  if (href === "/directory") {
    return pathname === "/directory" && !currentType;
  }
  if (type) {
    return pathname === "/directory" && currentType === type;
  }
  if (href === "/categories") {
    return pathname.startsWith("/categories");
  }
  return pathname === href;
}

export function DesktopNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type");

  return (
    <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 text-xs font-medium">
      {NAV_LINKS.map((item) => {
        const active = isNavLinkActive(item.href, item.type, pathname, currentType);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative py-1 transition ${
              active
                ? "font-semibold text-[var(--foreground)] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[var(--primary)]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNavToggle({ isAuthenticated }: { isAuthenticated: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentType = searchParams.get("type");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname, currentType]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] text-[var(--foreground)] transition hover:border-[var(--ring)] md:hidden"
      >
        {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
      </button>

      {open && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-x-0 top-14 z-40 border-b border-[var(--border)] bg-[var(--background)] px-4 py-4 shadow-lg md:hidden"
        >
          <nav aria-label="Mobile navigation" className="mx-auto max-w-6xl space-y-1">
            {NAV_LINKS.map((item) => {
              const active = isNavLinkActive(item.href, item.type, pathname, currentType);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-3 text-sm transition ${
                    active
                      ? "bg-[var(--accent)] font-semibold text-[var(--foreground)]"
                      : "font-medium text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3">
              <Link
                href={isAuthenticated ? "/dashboard" : "/sign-in"}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-sm font-medium text-[var(--foreground)] transition hover:border-[var(--ring)]"
              >
                {isAuthenticated ? "Dashboard" : "Sign in"}
              </Link>
              <Link
                href="/dashboard/listings/new"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-lg bg-[var(--contrast)] px-3 text-sm font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Submit a listing
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
