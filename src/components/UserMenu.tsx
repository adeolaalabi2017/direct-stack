"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { signOut } from "@/lib/auth-client";

interface UserMenuProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export function UserMenu({ user }: UserMenuProps) {
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/dashboard"
        aria-label="Dashboard"
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--ring)]"
      >
        <LayoutDashboard className="h-3.5 w-3.5 text-[var(--muted-foreground)]" aria-hidden="true" />
        <span className="hidden md:inline">{user.name.split(" ")[0]}</span>
      </Link>

      {user.role === "ADMIN" && (
        <Link
          href="/admin"
          aria-label="Admin console"
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 text-xs font-medium text-amber-600 dark:text-amber-400 transition hover:bg-amber-500/20"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Admin</span>
        </Link>
      )}

      <Link
        href="/dashboard/listings/new"
        className="hidden sm:inline-flex h-9 items-center rounded-lg bg-[var(--contrast)] px-3.5 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
      >
        Submit
      </Link>

      <button
        type="button"
        onClick={handleSignOut}
        aria-label="Sign out"
        title="Sign out"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] text-[var(--muted-foreground)] transition hover:border-[var(--ring)] hover:text-[var(--foreground)]"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
