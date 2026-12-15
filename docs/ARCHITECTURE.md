# Architecture & Data Model

## Directory Layout

```text
prisma/
  schema.prisma        # PostgreSQL models, enums, and indexes
  seed.ts              # Idempotent seed for admin, owner, categories, tags, listings
src/
  actions/             # Server Actions (listings, billing, admin, profile)
  app/
    api/               # Route Handlers (auth, stripe webhook, uploads, health)
    (public routes)    # /, /directory, /categories/[slug], /listings/[slug], /pricing
    dashboard/         # Authenticated user & owner workspace
    admin/             # Admin-guarded moderation & management console
  components/          # Reusable UI and interactive client components
  lib/                 # Auth, Prisma, Stripe, S3/local storage, email, Zod validators
tests/                 # Vitest unit tests
```

## Authentication & RBAC (`src/lib/auth.ts`)

Direct Stack uses **Better Auth** with the Prisma PostgreSQL adapter:
- `getSession()` reads the request headers and resolves the active session.
- `requireUser()` verifies authentication, loads the user's current `role` and `status` from PostgreSQL, and redirects suspended or unauthenticated visitors to `/sign-in`.
- `requireAdmin()` enforces `role === "ADMIN"` on all `/admin` layouts and admin Server Actions.

## Core Data Models (`prisma/schema.prisma`)

- **User / Session / Account / Verification**: Better Auth identity tables extended with `role` (`USER | OWNER | ADMIN`), `status` (`ACTIVE | SUSPENDED`), `stripeCustomerId`, and `proUntil`.
- **Category & Tag**: Directory taxonomy supporting optional `ListingType` scoping (`BUSINESS | SAAS | SERVICE`).
- **Listing**: Stores business/product/service metadata, location fields, media URLs, `status` (`DRAFT | PENDING | APPROVED | REJECTED | ARCHIVED`), `isFeatured`, `featuredUntil`, and `viewsCount`.
- **Review & Bookmark**: Verified user reviews (`@@unique([listingId, userId])`) and user bookmarks (`@@id([userId, listingId])`).
- **Payment & AuditLog**: Stripe transaction records and immutable admin action logs.

## Media Storage (`src/lib/storage.ts`)

`uploadMediaFile(file, folder)` validates MIME types (`jpeg`, `png`, `webp`, `gif`) and enforces a 5 MB limit:
- **Production (S3 / Cloudflare R2)**: Uploads via `@aws-sdk/client-s3` when `S3_BUCKET`, `S3_ACCESS_KEY_ID`, and `S3_SECRET_ACCESS_KEY` are provided.
- **Local Development Fallback**: Writes directly to `public/uploads/<folder>/` and returns `/uploads/<folder>/<filename>`.
