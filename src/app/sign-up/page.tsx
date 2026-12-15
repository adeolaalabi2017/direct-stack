"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { signUp } from "@/lib/auth-client";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await signUp.email({
      name,
      email,
      password,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error.message || "Unable to create account.");
      return;
    }

    router.push(safeNext);
    router.refresh();
  }

  const signInHref = nextParam ? `/sign-in?next=${encodeURIComponent(safeNext)}` : "/sign-in";

  return (
    <div className="w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] p-7">
      <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">
        Create your account
      </h1>
      <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
        Submit a listing, leave reviews, and save favorite tools & businesses.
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
            htmlFor="sign-up-name"
            className="block text-xs font-medium text-[var(--foreground)]"
          >
            Full Name
          </label>
          <input
            id="sign-up-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)]"
          />
        </div>

        <div>
          <label
            htmlFor="sign-up-email"
            className="block text-xs font-medium text-[var(--foreground)]"
          >
            Email
          </label>
          <input
            id="sign-up-email"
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
            htmlFor="sign-up-password"
            className="block text-xs font-medium text-[var(--foreground)]"
          >
            Password{" "}
            <span className="font-normal text-[var(--muted-foreground)]">
              (min 8 chars)
            </span>
          </label>
          <input
            id="sign-up-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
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
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[var(--muted-foreground)]">
        Already registered?{" "}
        <Link href={signInHref} className="font-semibold text-[var(--primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <Suspense
        fallback={
          <div className="h-[26rem] w-full rounded-xl border border-[var(--border)] bg-[var(--panel)] p-7" />
        }
      >
        <SignUpForm />
      </Suspense>
    </div>
  );
}
