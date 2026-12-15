import { SidebarNav, type SidebarNavItem } from "@/components/SidebarNav";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const navItems: SidebarNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: "overview" },
  { href: "/dashboard/listings", label: "My Listings", icon: "listings" },
  { href: "/dashboard/listings/new", label: "Submit Listing", icon: "new" },
  { href: "/dashboard/bookmarks", label: "Bookmarks", icon: "bookmarks" },
  { href: "/dashboard/billing", label: "Billing & Boosts", icon: "billing" },
  { href: "/dashboard/profile", label: "Profile", icon: "profile" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
            <div className="border-b border-[var(--border)] px-2 pb-3">
              <p className="text-xs font-medium text-[var(--muted-foreground)]">
                Account
              </p>
              <p className="mt-1 truncate font-display text-sm font-bold text-[var(--foreground)]">
                {user.name}
              </p>
              <p className="truncate text-xs text-[var(--muted-foreground)]">{user.email}</p>
            </div>

            <SidebarNav items={navItems} ariaLabel="Dashboard navigation" />
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
