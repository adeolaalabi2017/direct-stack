# Stripe Payments & Webhooks

Direct Stack supports both one-time boosts and recurring subscriptions via Stripe Checkout and the Stripe Billing Portal.

## Plans (`src/lib/stripe.ts`)

1. **`FEATURED_30D` ($49 one-time)**: Pins a specific listing (`listingId` in session metadata) to Featured placements for 30 days (`isFeatured = true`, `featuredUntil = now + 30d`).
2. **`PRO_MONTHLY` ($29/month subscription)**: Grants `OWNER` Pro status (`proUntil`) with ongoing subscription lifecycle updates.

If `STRIPE_PRICE_FEATURED_30D` or `STRIPE_PRICE_PRO_MONTHLY` are omitted, `createCheckoutAction` automatically uses inline `price_data` so you can test Checkout immediately with just `STRIPE_SECRET_KEY`.

## Testing Webhooks Locally

1. Install and authenticate the [Stripe CLI](https://stripe.com/docs/stripe-cli).
2. Forward webhook events to your local Route Handler:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
3. Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` in `.env`.
4. Trigger a test checkout from `/pricing` or `/dashboard/billing`.

## Handled Events (`src/app/api/webhooks/stripe/route.ts`)

- `checkout.session.completed`: Records or updates the `Payment` row, activates Featured status on the target listing, or activates `proUntil` on the user.
- `invoice.paid`: Extends `proUntil` and marks subscription payments as `COMPLETED`.
- `customer.subscription.deleted`: Clears `proUntil` and marks the subscription payment as `CANCELED`.
