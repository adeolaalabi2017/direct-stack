import { ShieldCheck } from "lucide-react";
import { SidebarNav, type SidebarNavItem } from "@/components/SidebarNav";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const adminNav: SidebarNavItem[] = [
  { href: "/admin", label: "Overview", icon: "admin-overview" },
  { href: "/admin/moderation", label: "Moderation Queue", icon: "moderation" },
  { href: "/admin/listings", label: "All Listings", icon: "listings" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/payments", label: "Payments", icon: "billing" },
  { href: "/admin/audit", label: "Audit Log", icon: "audit" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-2 pb-3">
              <ShieldCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-[var(--foreground)]">
                  Admin Console
                </p>
                <p className="truncate text-xs text-[var(--muted-foreground)]">
                  {admin.email}
                </p>
              </div>
            </div>

            <SidebarNav items={adminNav} ariaLabel="Admin navigation" />
          </div>
        </aside>

        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
