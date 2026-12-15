"use server";

import { PlanType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { ensureStripeCustomer, PLANS, stripe } from "@/lib/stripe";

export async function createCheckoutAction(params: {
  planType: Exclude<PlanType, "FREE">;
  listingId?: string;
}) {
  const user = await requireUser();

  if (!stripe) {
    return {
      ok: false as const,
      error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to your .env file.",
    };
  }

  const plan = PLANS[params.planType];
  if (!plan) {
    return { ok: false as const, error: "Invalid plan selected." };
  }

  if (params.planType === "FEATURED_30D" && params.listingId) {
    const listing = await prisma.listing.findUnique({
      where: { id: params.listingId },
      select: { ownerId: true },
    });
    if (!listing || (listing.ownerId !== user.id && user.role !== "ADMIN")) {
      return { ok: false as const, error: "Listing not found or unauthorized." };
    }
  }

  const customerId = await ensureStripeCustomer(user.id);

  const lineItem = plan.stripePriceId
    ? { price: plan.stripePriceId, quantity: 1 }
    : {
        price_data: {
          currency: "usd",
          unit_amount: plan.priceCents,
          product_data: {
            name: plan.name,
            description: plan.description,
          },
          ...(plan.mode === "subscription"
            ? { recurring: { interval: "month" as const } }
            : {}),
        },
        quantity: 1,
      };

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: plan.mode,
    line_items: [lineItem],
    success_url: `${env.appUrl}/dashboard/billing?checkout=success`,
    cancel_url: `${env.appUrl}/pricing?checkout=canceled`,
    metadata: {
      userId: user.id,
      planType: plan.id,
      listingId: params.listingId || "",
    },
  });

  return { ok: true as const, url: session.url };
}

export async function createBillingPortalAction() {
  const user = await requireUser();

  if (!stripe) {
    return {
      ok: false as const,
      error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY to your .env file.",
    };
  }

  const customerId = await ensureStripeCustomer(user.id);
  const portal = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${env.appUrl}/dashboard/billing`,
  });

  return { ok: true as const, url: portal.url };
}
