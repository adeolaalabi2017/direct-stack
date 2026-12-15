import { randomBytes } from "node:crypto";

/**
 * Values that are obviously placeholders and must never sign sessions.
 * Keep in sync with .env.example.
 */
const KNOWN_PLACEHOLDER_SECRETS = new Set([
  "",
  "replace-with-a-random-32-char-secret-string",
  "dev-only-secret-change-in-production-32chars",
]);

/**
 * Better Auth signs session cookies with this secret. A known/guessable secret
 * means anyone can forge a session for any user, so we never fall back to a
 * hardcoded string.
 *
 * - Production runtime (next start, docker, serverless): fail fast with a clear
 *   error when the secret is missing or a placeholder.
 * - Build phase (next build): warn only, so builds without secrets still succeed.
 * - Development: warn loudly and use a random per-process secret, so a leaked
 *   known string is never used even locally.
 */
function resolveBetterAuthSecret(): string {
  const raw = process.env.BETTER_AUTH_SECRET;
  const isPlaceholder = !raw || KNOWN_PLACEHOLDER_SECRETS.has(raw.trim());
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  if (isPlaceholder) {
    if (process.env.NODE_ENV === "production" && !isBuildPhase) {
      throw new Error(
        "BETTER_AUTH_SECRET is missing or still a placeholder. " +
          "Generate one with `openssl rand -base64 32` and set it in your environment before starting the server."
      );
    }

    console.warn(
      "[env] BETTER_AUTH_SECRET is missing or a placeholder; using a temporary random secret for this process. " +
        "Sessions will not survive a restart. Set BETTER_AUTH_SECRET to fix this."
    );
    return randomBytes(32).toString("base64url");
  }

  return raw;
}

export const env = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  appName: process.env.NEXT_PUBLIC_APP_NAME || "Direct Stack",
  databaseUrl: process.env.DATABASE_URL || "",
  betterAuthSecret: resolveBetterAuthSecret(),
  betterAuthUrl:
    process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  stripePriceFeatured30d: process.env.STRIPE_PRICE_FEATURED_30D || "",
  stripePriceProMonthly: process.env.STRIPE_PRICE_PRO_MONTHLY || "",
  s3Bucket: process.env.S3_BUCKET || "",
  s3Region: process.env.S3_REGION || "auto",
  s3Endpoint: process.env.S3_ENDPOINT || "",
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || "",
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
  s3PublicUrl: process.env.S3_PUBLIC_URL || "",
  resendApiKey: process.env.RESEND_API_KEY || "",
  emailFrom: process.env.EMAIL_FROM || "Direct Stack <noreply@directstack.dev>",
};

export function isS3Configured(): boolean {
  return Boolean(env.s3Bucket && env.s3AccessKeyId && env.s3SecretAccessKey);
}

export function isStripeConfigured(): boolean {
  return Boolean(env.stripeSecretKey);
}
