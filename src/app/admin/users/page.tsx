import { UserAdminControls } from "@/components/admin/AdminControls";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function AdminUsersPage() {
  const currentAdmin = await requireAdmin();

  const users = await prisma.user.findMany({
    include: {
      _count: { select: { listings: true, payments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          User Management ({users.length})
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Assign roles and manage account access across the platform.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--card)] uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Listings</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-[var(--foreground)]">{u.name}</p>
                  <p className="text-[11px] text-[var(--muted-foreground)]">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      u.status === "ACTIVE"
                        ? "bg-emerald-500/15 text-emerald-500"
                        : "bg-red-500/15 text-red-500"
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[var(--foreground)]">
                  {u._count.listings}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">
                  {formatDate(u.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <UserAdminControls
                      userId={u.id}
                      currentRole={u.role}
                      currentStatus={u.status}
                      isSelf={u.id === currentAdmin.id}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
