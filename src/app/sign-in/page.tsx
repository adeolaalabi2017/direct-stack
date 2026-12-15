"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { signIn } from "@/lib/auth-client";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signIn.email({
      email,
      password,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error.message || "Invalid email or password.");
      return;
    }

    router.push(safeNext);
    router.refresh();
  }

  const signUpHref = nextParam ? `/sign-up?next=${encodeURIComponent(safeNext)}` : "/sign-up";

  return (
    <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] p-7">
      <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
        Sign in to Direct Stack
      </h1>
      <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
        Manage your listings, saved bookmarks, and billing.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-500"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="sign-in-email"
            className="block text-xs font-medium text-[var(--foreground)]"
          >
            Email
          </label>
          <input
            id="sign-in-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)]"
          />
        </div>

        <div>
          <label
            htmlFor="sign-in-password"
            className="block text-xs font-medium text-[var(--foreground)]"
          >
            Password
          </label>
          <input
            id="sign-in-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--muted-foreground)]">
        New here?{" "}
        <Link href={signUpHref} className="font-semibold text-[var(--primary)] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function SignInPage() {
  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <Suspense
        fallback={
          <div className="h-96 w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] p-7" />
        }
      >
        <SignInForm />
      </Suspense>
    </div>
  );
}
