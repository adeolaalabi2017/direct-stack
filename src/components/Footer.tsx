import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { env } from "@/lib/env";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Directory Search block */}
          <div className="space-y-4 lg:col-span-5">
            <p className="font-display text-sm font-semibold text-[var(--foreground)]">
              Search the directory
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--muted-foreground)]">
              Find verified SaaS tools, B2B agencies, and local service providers by keyword or city.
            </p>
            <form action="/directory" method="GET" className="flex max-w-sm gap-2">
              <input
                type="text"
                name="q"
                aria-label="Search listings or keywords"
                placeholder="Search listings or keywords..."
                className="h-9 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)]"
              />
              <button
                type="submit"
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[var(--contrast)] px-3.5 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Explore
              </button>
            </form>
          </div>

          {/* 3 Link columns */}
          <div className="grid grid-cols-3 gap-6 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Browse
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted-foreground)]">
                <li>
                  <Link href="/directory" className="hover:text-[var(--foreground)]">
                    All Listings
                  </Link>
                </li>
                <li>
                  <Link href="/directory?type=SAAS" className="hover:text-[var(--foreground)]">
                    SaaS &amp; Tools
                  </Link>
                </li>
                <li>
                  <Link href="/directory?type=BUSINESS" className="hover:text-[var(--foreground)]">
                    Businesses
                  </Link>
                </li>
                <li>
                  <Link href="/directory?type=SERVICE" className="hover:text-[var(--foreground)]">
                    Local Services
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Categories
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted-foreground)]">
                <li>
                  <Link href="/categories" className="hover:text-[var(--foreground)]">
                    All Categories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/categories/developer-tools"
                    className="hover:text-[var(--foreground)]"
                  >
                    Developer Tools
                  </Link>
                </li>
                <li>
                  <Link
                    href="/categories/b2b-agencies"
                    className="hover:text-[var(--foreground)]"
                  >
                    B2B Agencies
                  </Link>
                </li>
                <li>
                  <Link
                    href="/categories/home-trades"
                    className="hover:text-[var(--foreground)]"
                  >
                    Home &amp; Trades
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--foreground)]">
                Quick Links
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted-foreground)]">
                <li>
                  <Link
                    href="/dashboard/listings/new"
                    className="hover:text-[var(--foreground)]"
                  >
                    Submit Listing
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-[var(--foreground)]">
                    Featured &amp; Pro
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-[var(--foreground)]">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/sitemap.xml" className="hover:text-[var(--foreground)]">
                    Sitemap
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {env.appName}. Curated directory for tools, agencies, and local services.
          </p>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
