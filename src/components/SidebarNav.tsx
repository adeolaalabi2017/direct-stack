"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bookmark,
  CheckSquare,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  PlusCircle,
  UserCog,
  Users,
} from "lucide-react";

const ICONS = {
  overview: LayoutDashboard,
  "admin-overview": LayoutGrid,
  listings: ListChecks,
  new: PlusCircle,
  bookmarks: Bookmark,
  billing: CreditCard,
  profile: UserCog,
  moderation: CheckSquare,
  users: Users,
  categories: FolderTree,
  audit: Activity,
} as const;

export type SidebarIconKey = keyof typeof ICONS;

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: SidebarIconKey;
}

export function SidebarNav({
  items,
  ariaLabel = "Sidebar navigation",
}: {
  items: SidebarNavItem[];
  ariaLabel?: string;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label={ariaLabel} className="mt-3 space-y-1">
      {items.map((item) => {
        const Icon = ICONS[item.icon];
        const isRoot = item.href === "/dashboard" || item.href === "/admin";
        const active = isRoot
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition ${
              active
                ? "bg-[var(--accent)] font-semibold text-[var(--foreground)]"
                : "font-medium text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
