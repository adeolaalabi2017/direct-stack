import Link from "next/link";
import { Check } from "lucide-react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { getSession } from "@/lib/auth";
import { PLANS } from "@/lib/stripe";
import { formatCurrency } from "@/lib/utils";

export const metadata = {
  title: "Pricing",
  description: "Simple plans for listing businesses, SaaS products, and local services.",
};

export default async function PricingPage() {
  const session = await getSession();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl space-y-2.5">
        <h1 className="font-display text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
          Transparent Directory Pricing
        </h1>
        <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
          Start with a free standard listing, or upgrade for featured placement and multi-listing management.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {/* Free Tier */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--foreground)]">
              Standard Listing
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Everything you need to get indexed and discovered in the directory.
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums text-[var(--foreground)]">
                $0
              </span>
              <span className="text-xs text-[var(--muted-foreground)]">forever</span>
            </div>

            <ul className="mt-6 space-y-2.5 text-xs text-[var(--foreground)]/85">
              {[
                "Full company / product profile page",
                "Search & category indexing",
                "Community reviews & bookmarks",
                "Owner dashboard editing",
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Link
              href={session?.user ? "/dashboard/listings/new" : "/sign-up?next=/dashboard/listings/new"}
              className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--ring)] hover:bg-[var(--accent)]"
            >
              Submit Free Listing
            </Link>
          </div>
        </div>

        {/* Featured 30D */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--primary)] bg-[var(--panel)] p-6">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--foreground)]">
                {PLANS.FEATURED_30D.name}
              </h2>
              <span className="text-xs font-semibold text-[var(--primary)]">
                Recommended
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              {PLANS.FEATURED_30D.description}
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums text-[var(--foreground)]">
                {formatCurrency(PLANS.FEATURED_30D.priceCents)}
              </span>
              <span className="text-xs text-[var(--muted-foreground)]">
                {PLANS.FEATURED_30D.intervalLabel}
              </span>
            </div>

            <ul className="mt-6 space-y-2.5 text-xs text-[var(--foreground)]/85">
              {PLANS.FEATURED_30D.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            {session?.user ? (
              <Link
                href="/dashboard/billing"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
              >
                Choose Listing to Feature
              </Link>
            ) : (
              <Link
                href="/sign-in?next=/dashboard/billing"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)]"
              >
                Sign in to Boost
              </Link>
            )}
          </div>
        </div>

        {/* Pro Monthly */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--foreground)]">
              {PLANS.PRO_MONTHLY.name}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
              {PLANS.PRO_MONTHLY.description}
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold tabular-nums text-[var(--foreground)]">
                {formatCurrency(PLANS.PRO_MONTHLY.priceCents)}
              </span>
              <span className="text-xs text-[var(--muted-foreground)]">
                {PLANS.PRO_MONTHLY.intervalLabel}
              </span>
            </div>

            <ul className="mt-6 space-y-2.5 text-xs text-[var(--foreground)]/85">
              {PLANS.PRO_MONTHLY.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            {session?.user ? (
              <CheckoutButton
                planType="PRO_MONTHLY"
                label="Subscribe to Pro"
                variant="dark"
              />
            ) : (
              <Link
                href="/sign-in?next=/dashboard/billing"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[var(--contrast)] px-4 text-xs font-semibold text-[var(--contrast-foreground)] transition opacity-95 hover:opacity-100"
              >
                Sign in to Subscribe
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Billing Details */}
      <section className="mt-14 border-t border-[var(--border)] pt-10">
        <h2 className="font-display text-lg font-semibold text-[var(--foreground)]">
          How billing works
        </h2>
        <div className="mt-6 grid gap-8 md:grid-cols-3">
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              One-time Featured Boosts
            </h3>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Each boost is a single {formatCurrency(PLANS.FEATURED_30D.priceCents)} payment that pins one approved listing to homepage featured slots and top search results for 30 days without auto-renewal.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Pro Pass vs. Featured Boosts
            </h3>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              The Pro Directory Pass expands your account to 10 active listings, 24-hour priority review, and view insights. Featured placement boosts are purchased per listing from your billing dashboard.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Self-serve Stripe management
            </h3>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Pro subscriptions renew monthly and can be updated, downloaded as invoices, or canceled anytime from the Stripe billing portal in your account.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
