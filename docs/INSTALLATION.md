# Installation Guide

Follow these steps to run **Direct Stack** locally.

## Prerequisites

- **Bun** (`>= 1.2`) or **Node.js** (`>= 20`)
- **PostgreSQL 16** (local install, Docker via `docker-compose.yml`, or managed Postgres)
- Optional: **Stripe CLI** for testing webhooks locally

## 1. Install Dependencies

```bash
bun install
```

## 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Minimum required variables for local development:

- `DATABASE_URL`: PostgreSQL connection string (default matches `docker-compose.yml`).
- `BETTER_AUTH_SECRET`: A random 32+ character string (`openssl rand -base64 32`).
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL`: `http://localhost:3000`.

Optional integrations (safe fallbacks are built in when left empty):

- **Stripe**: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- **S3 / Cloudflare R2**: `S3_BUCKET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` (falls back to `public/uploads/`)
- **Resend Email**: `RESEND_API_KEY`, `EMAIL_FROM` (falls back to server console logging)
- **Social OAuth**: `GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET`

## 3. Start PostgreSQL & Initialize the Schema

If using Docker:

```bash
docker compose up -d
```

Generate the Prisma client, apply the schema, and seed initial categories, tags, and sample listings:

```bash
bun run db:generate
bun run db:push
bun run db:seed
```

To create a first admin account in the UI:
1. Start the app (`bun run dev`) and sign up at `/sign-up`.
2. Promote your user to `ADMIN` via Prisma Studio (`bun run db:studio`) or SQL:
   ```sql
   UPDATE "user" SET role = 'ADMIN' WHERE email = 'you@example.com';
   ```

## 4. Verify & Run

```bash
bun run typecheck
bun run test
bun run dev
```
