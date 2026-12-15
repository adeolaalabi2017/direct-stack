# Direct Stack

A complete, production-ready **Next.js (App Router) + TypeScript + Prisma + Better Auth + Stripe** directory platform supporting **B2B Businesses**, **SaaS & Software Tools**, and **Local Services**.

## Core Features

- **Public Directory**: Full-text keyword search, listing type filters (`BUSINESS`, `SAAS`, `SERVICE`), category browsing, sorting, pagination, dynamic SEO metadata, JSON-LD structured data, and XML sitemap.
- **Authentication & RBAC (Better Auth)**: Email/password and optional Google/GitHub OAuth backed by PostgreSQL + Prisma with `USER`, `OWNER`, and `ADMIN` roles and account suspension enforcement.
- **Owner Dashboard (`/dashboard`)**: Submit and edit listings, save drafts, track moderation status and reviewer feedback, upload logos/cover images, manage saved bookmarks, and handle billing.
- **Admin Console (`/admin`)**: Moderation queue with approve/reject reasons + email notifications, listing & featured management, user role/status management, category taxonomy CRUD, payment ledger, and audit logging.
- **Stripe Integration**: One-time 30-day Featured Listing Boost (`FEATURED_30D`), recurring Pro Monthly Pass (`PRO_MONTHLY`), Stripe Customer Portal, and idempotent webhook processing.
- **Hybrid Media Storage**: S3 / Cloudflare R2 uploads via `@aws-sdk/client-s3` with automatic local filesystem fallback (`public/uploads/`) for local development.
- **Transactional Emails**: Resend integration for moderation notifications with console-log fallback in development.

## Quick Start

```bash
# 1. Install dependencies
bun install

# 2. Configure environment
cp .env.example .env

# 3. Start PostgreSQL (via Docker Compose)
docker compose up -d

# 4. Run database schema push/migration & seed sample data
bun run db:generate
bun run db:push
bun run db:seed

# 5. Start the development server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Documentation

- [Installation Guide](docs/INSTALLATION.md)
- [Architecture & Data Model](docs/ARCHITECTURE.md)
- [Stripe Payments & Webhooks](docs/PAYMENTS.md)
- [Production Deployment](docs/DEPLOYMENT.md)
