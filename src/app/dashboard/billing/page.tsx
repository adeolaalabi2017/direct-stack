import { BillingPortalButton, CheckoutButton } from "@/components/CheckoutButton";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PLANS } from "@/lib/stripe";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const user = await requireUser();
  const { checkout } = await searchParams;

  const [listings, payments] = await Promise.all([
    prisma.listing.findMany({
      where: { ownerId: user.id },
      select: { id: true, title: true, isFeatured: true, featuredUntil: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { userId: user.id },
      include: { listing: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const isProActive = Boolean(user.proUntil && user.proUntil > new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
            Billing & Featured Boosts
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Manage your Pro subscription, boost individual listings, and view receipts.
          </p>
        </div>

        <BillingPortalButton />
      </div>

      {checkout === "success" && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-500">
          Payment completed! Your account or featured placement will update automatically via webhook.
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[var(--foreground)]">
              {PLANS.PRO_MONTHLY.name}
            </h2>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                isProActive
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-[var(--card)] text-[var(--muted-foreground)]"
              }`}
            >
              {isProActive ? "Active" : "Free Tier"}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {PLANS.PRO_MONTHLY.description}
          </p>
          <p className="font-display text-2xl font-bold text-[var(--foreground)]">
            {formatCurrency(PLANS.PRO_MONTHLY.priceCents)}{" "}
            <span className="text-xs font-normal text-[var(--muted-foreground)]">/ month</span>
          </p>
          {!isProActive && (
            <CheckoutButton planType="PRO_MONTHLY" label="Upgrade to Pro Monthly" />
          )}
        </div>

        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <h2 className="font-display text-base font-bold text-[var(--foreground)]">
            {PLANS.FEATURED_30D.name}
          </h2>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {PLANS.FEATURED_30D.description}
          </p>

          {listings.length === 0 ? (
            <p className="text-xs text-[var(--muted-foreground)]">
              Create a listing first to purchase a 30-day Featured boost.
            </p>
          ) : (
            <div className="space-y-2.5">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--foreground)]">{item.title}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      {item.isFeatured
                        ? `Featured until ${formatDate(item.featuredUntil)}`
                        : "Standard placement"}
                    </p>
                  </div>
                  <div className="w-40">
                    <CheckoutButton
                      planType="FEATURED_30D"
                      listingId={item.id}
                      label={`Boost (${formatCurrency(PLANS.FEATURED_30D.priceCents)})`}
                      variant="dark"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
        <h2 className="font-display text-base font-bold text-[var(--foreground)]">
          Payment History
        </h2>
        {payments.length === 0 ? (
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
            No transactions recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border)] uppercase text-[var(--muted-foreground)]">
                <tr>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2 pr-4">Listing</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium text-[var(--foreground)]">{p.planType}</td>
                    <td className="py-3 pr-4 text-[var(--muted-foreground)]">
                      {p.listing?.title || "Account"}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[var(--foreground)]">
                      {formatCurrency(p.amount, p.currency)}
                    </td>
                    <td className="py-3 pr-4 text-[var(--foreground)]">{p.status}</td>
                    <td className="py-3 text-[var(--muted-foreground)]">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
