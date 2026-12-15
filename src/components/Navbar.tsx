import Link from "next/link";
import { Suspense } from "react";
import { CommandPalette } from "@/components/CommandPalette";
import { DesktopNavLinks, MobileNavToggle } from "@/components/NavNavigation";
import { UserMenu } from "@/components/UserMenu";
import { getSession } from "@/lib/auth";
import { env } from "@/lib/env";

export async function Navbar() {
  const session = await getSession();
  const user = session?.user as
    | { name: string; email: string; role?: string }
    | undefined;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-display text-sm font-bold text-[var(--foreground)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4 text-[var(--foreground)]"
              fill="currentColor"
            >
              <rect x="2" y="10" width="3.5" height="8" rx="1" />
              <rect x="8.25" y="6" width="3.5" height="12" rx="1" />
              <rect x="14.5" y="2" width="3.5" height="16" rx="1" />
            </svg>
            <span>{env.appName}</span>
          </Link>

          <Suspense fallback={null}>
            <DesktopNavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-2">
          <CommandPalette />

          {user ? (
            <UserMenu
              user={{
                name: user.name,
                email: user.email,
                role: user.role || "USER",
              }}
            />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--ring)]"
              >
                Sign in
              </Link>
              <Link
                href="/dashboard/listings/new"
                className="hidden sm:inline-flex h-9 items-center rounded-lg bg-[var(--contrast)] px-3.5 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Submit
              </Link>
            </>
          )}

          <Suspense fallback={null}>
            <MobileNavToggle isAuthenticated={Boolean(user)} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
