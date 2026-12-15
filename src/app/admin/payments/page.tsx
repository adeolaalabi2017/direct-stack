import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    include: {
      user: { select: { name: true, email: true } },
      listing: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
          Payments & Subscriptions ({payments.length})
        </h1>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          All Stripe checkout sessions, featured boosts, and Pro subscriptions.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--panel)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--card)] uppercase text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Listing</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {payments.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-xs text-[var(--muted-foreground)]"
                >
                  No payments recorded yet.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--foreground)]">{p.user.name}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">{p.user.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">{p.planType}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {p.listing?.title || "Account Subscription"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--foreground)]">
                    {formatCurrency(p.amount, p.currency)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--foreground)]">{p.status}</td>
                  <td className="px-4 py-3 text-[var(--muted-foreground)]">
                    {formatDate(p.createdAt)}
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
