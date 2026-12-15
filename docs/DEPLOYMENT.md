# Production Deployment Checklist

## 1. Database (Managed PostgreSQL)

Provision a PostgreSQL 16 database (Neon, Supabase, RDS, or Railway) and set `DATABASE_URL`.
Run migrations against production:

```bash
bunx prisma migrate deploy
bun run db:seed
```

## 2. Environment Variables

Ensure these variables are set in your hosting provider (Vercel, Railway, Fly.io, or Docker):

- `NEXT_PUBLIC_APP_URL` & `BETTER_AUTH_URL`: Your production `https://` domain
- `BETTER_AUTH_SECRET`: Unique production secret (`openssl rand -base64 32`)
- `DATABASE_URL`: Production Postgres URL
- `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET`: Live Stripe keys + production webhook secret
- `STRIPE_PRICE_FEATURED_30D` & `STRIPE_PRICE_PRO_MONTHLY`: Live Stripe Price IDs
- `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL`: Configure Cloudflare R2 or AWS S3 so uploads persist across serverless/ephemeral containers
- `RESEND_API_KEY` & `EMAIL_FROM`: Verified sending domain in Resend

## 3. Stripe Production Webhook

In the Stripe Dashboard → Developers → Webhooks, register:
- **Endpoint URL**: `https://yourdomain.com/api/webhooks/stripe`
- **Events**:
  - `checkout.session.completed`
  - `invoice.paid`
  - `customer.subscription.deleted`

## 4. Build & Health Check

```bash
bun run typecheck
bun run test
bun run build
bun run start
```

Verify health endpoint: `GET /api/health` returns `200 OK` with `{ "status": "ok" }`.
