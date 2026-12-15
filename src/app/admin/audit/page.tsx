import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Audit Log
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          Immutable record of administrative moderation, user, and taxonomy actions.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--card)] uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {logs.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-xs text-[var(--muted-foreground)]"
                >
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--foreground)]">
                    {log.action}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {log.targetType} · {log.targetId}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {log.actor ? `${log.actor.name} (${log.actor.email})` : "System"}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {formatDate(log.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
