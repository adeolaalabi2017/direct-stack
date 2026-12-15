import Stripe from "stripe";
import { PlanType, PaymentStatus } from "@prisma/client";
import { env, isStripeConfigured } from "@/lib/env";
import { prisma } from "@/lib/prisma";

export const stripe = isStripeConfigured() ? new Stripe(env.stripeSecretKey) : null;

export interface PlanDefinition {
  id: PlanType;
  name: string;
  description: string;
  priceCents: number;
  intervalLabel: string;
  mode: "payment" | "subscription";
  stripePriceId: string;
  features: string[];
}

export const PLANS: Record<Exclude<PlanType, "FREE">, PlanDefinition> = {
  FEATURED_30D: {
    id: "FEATURED_30D",
    name: "Featured Listing Boost",
    description: "Pin your listing to the top of search results and homepage featured slots for 30 days.",
    priceCents: 4900,
    intervalLabel: "one-time / 30 days",
    mode: "payment",
    stripePriceId: env.stripePriceFeatured30d,
    features: [
      "30-day homepage Featured placement",
      "Top priority in category & keyword search",
      "Verified Featured badge on listing card",
      "Highlighted dofollow website link",
    ],
  },
  PRO_MONTHLY: {
    id: "PRO_MONTHLY",
    name: "Pro Directory Pass",
    description: "Built for agencies, studios, and multi-product founders managing multiple listings.",
    priceCents: 2900,
    intervalLabel: "per month",
    mode: "subscription",
    stripePriceId: env.stripePriceProMonthly,
    features: [
      "Up to 10 active listings under one account",
      "Priority moderation review within 24 hours",
      "Detailed analytics & view insights",
      "Self-serve Stripe billing & invoices",
    ],
  },
};

export async function ensureStripeCustomer(userId: string): Promise<string> {
  if (!stripe) {
    throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY in your environment.");
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true, name: true, stripeCustomerId: true },
  });

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name,
    metadata: { userId: user.id },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export async function handleStripeWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const planType = session.metadata?.planType as PlanType | undefined;
      const listingId = session.metadata?.listingId || null;

      if (!userId || !planType) return;

      const amount = session.amount_total ?? PLANS[planType as Exclude<PlanType, "FREE">]?.priceCents ?? 0;

      await prisma.payment.upsert({
        where: { stripeSessionId: session.id },
        update: {
          status: PaymentStatus.COMPLETED,
          stripeSubscriptionId:
            typeof session.subscription === "string" ? session.subscription : null,
          amount,
          currency: session.currency || "usd",
        },
        create: {
          userId,
          listingId,
          stripeSessionId: session.id,
          stripeSubscriptionId:
            typeof session.subscription === "string" ? session.subscription : null,
          planType,
          status: PaymentStatus.COMPLETED,
          amount,
          currency: session.currency || "usd",
          currentPeriodEnd:
            planType === "FEATURED_30D"
              ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
              : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      if (planType === "FEATURED_30D" && listingId) {
        const featuredUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await prisma.listing.update({
          where: { id: listingId },
          data: { isFeatured: true, featuredUntil },
        });
      }

      if (planType === "PRO_MONTHLY") {
        await prisma.user.update({
          where: { id: userId },
          data: {
            role: "OWNER",
            proUntil: new Date(Date.now() + 32 * 24 * 60 * 60 * 1000),
          },
        });
      }
      break;
    }

    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;

      // Resolve the subscription that generated this invoice: current API
      // versions put it under parent.subscription_details; very old payloads
      // carried it as invoice.subscription.
      const parentSubscription =
        invoice.parent?.subscription_details?.subscription ?? null;
      const legacySubscription = (
        invoice as unknown as { subscription?: unknown }
      ).subscription;
      const subscriptionId =
        typeof parentSubscription === "string"
          ? parentSubscription
          : typeof legacySubscription === "string"
            ? legacySubscription
            : null;

      const customerId = typeof invoice.customer === "string" ? invoice.customer : null;
      if (!customerId || !subscriptionId) return;

      const user = await prisma.user.findUnique({
        where: { stripeCustomerId: customerId },
        select: { id: true },
      });
      if (!user) return;

      // Only invoices for the Pro subscription extend Pro access. Any other
      // paid invoice on this customer (e.g. a one-off boost) must not grant it.
      const proPayment = await prisma.payment.findFirst({
        where: {
          stripeSubscriptionId: subscriptionId,
          planType: "PRO_MONTHLY",
        },
        select: { id: true },
      });
      if (!proPayment) return;

      const nextPeriod = new Date(Date.now() + 32 * 24 * 60 * 60 * 1000);
      await prisma.user.update({
        where: { id: user.id },
        data: { proUntil: nextPeriod },
      });

      await prisma.payment.updateMany({
        where: { stripeSubscriptionId: subscriptionId },
        data: { status: PaymentStatus.COMPLETED, currentPeriodEnd: nextPeriod },
      });
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = typeof subscription.customer === "string" ? subscription.customer : null;
      if (!customerId) return;

      // Keep OWNER only for users who still have listings: the role doubles as
      // "submitted a listing", so a Pro cancellation must not strip it there.
      const users = await prisma.user.findMany({
        where: { stripeCustomerId: customerId },
        select: {
          id: true,
          _count: { select: { listings: true } },
        },
      });

      for (const user of users) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            proUntil: null,
            ...(user._count.listings === 0 ? { role: "USER" as const } : {}),
          },
        });
      }

      await prisma.payment.updateMany({
        where: { stripeSubscriptionId: subscription.id },
        data: { status: PaymentStatus.CANCELED },
      });
      break;
    }

    default:
      break;
  }
}
