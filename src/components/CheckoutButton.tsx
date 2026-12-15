"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createBillingPortalAction, createCheckoutAction } from "@/actions/billing";

interface CheckoutButtonProps {
  planType: "FEATURED_30D" | "PRO_MONTHLY";
  listingId?: string;
  label: string;
  variant?: "primary" | "dark";
}

export function CheckoutButton({
  planType,
  listingId,
  label,
  variant = "primary",
}: CheckoutButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCheckout() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await createCheckoutAction({ planType, listingId });
        if (!res.ok) {
          setError(res.error);
          return;
        }
        if (res.url) {
          window.location.href = res.url;
        }
      } catch {
        router.push("/sign-in");
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleCheckout}
        disabled={isPending}
        className={`inline-flex h-10 w-full items-center justify-center rounded-lg px-4 text-xs font-semibold transition disabled:opacity-50 ${
          variant === "primary"
            ? "bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
            : "bg-[var(--contrast)] text-[var(--contrast-foreground)] opacity-95 hover:opacity-100"
        }`}
      >
        {isPending ? "Redirecting to Stripe..." : label}
      </button>
      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function BillingPortalButton() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handlePortal() {
    setError(null);
    startTransition(async () => {
      const res = await createBillingPortalAction();
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.url) {
        window.location.href = res.url;
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={handlePortal}
        disabled={isPending}
        className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--panel)] px-3.5 text-xs font-medium text-[var(--foreground)] transition hover:border-[var(--ring)] disabled:opacity-50"
      >
        {isPending ? "Opening Portal..." : "Manage Billing in Stripe"}
      </button>
      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
    </div>
  );
}
