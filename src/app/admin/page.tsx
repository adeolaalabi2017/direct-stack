import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [usersCount, approvedCount, pendingCount, revenueAgg, recentLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.listing.count({ where: { status: "APPROVED" } }),
      prisma.listing.count({ where: { status: "PENDING" } }),
      prisma.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
      prisma.auditLog.findMany({
        include: { actor: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  const totalRevenue = revenueAgg._sum.amount ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Admin Overview
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Platform health, moderation backlog, and recent administrative activity.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Total Users</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--foreground)]">
            {usersCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">
            Approved Listings
          </p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-500">
            {approvedCount}
          </p>
        </div>
        <Link
          href="/admin/moderation"
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 transition hover:bg-amber-500/15"
        >
          <p className="text-xs font-medium text-amber-500">Pending Review</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-amber-500">
            {pendingCount}
          </p>
        </Link>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)]">Total Revenue</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[var(--foreground)]">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
            Recent Audit Activity
          </h2>
          <Link
            href="/admin/audit"
            className="text-xs font-medium text-[var(--primary)] hover:underline"
          >
            View full log →
          </Link>
        </div>

        {recentLogs.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--muted-foreground)]">
            No admin actions logged yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[var(--border)] text-xs">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <span className="font-mono font-semibold text-[var(--foreground)]">
                    {log.action}
                  </span>{" "}
                  <span className="text-[var(--muted-foreground)]">
                    on {log.targetType} ({log.targetId.slice(0, 8)}…) by{" "}
                    {log.actor?.name || "System"}
                  </span>
                </div>
                <span className="text-[var(--muted-foreground)]">
                  {formatDate(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
