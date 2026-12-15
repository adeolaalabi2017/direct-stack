"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { updateProfileAction } from "@/actions/profile";

export function ProfileForm({
  initialName,
  initialImage,
  email,
  role,
}: {
  initialName: string;
  initialImage: string;
  email: string;
  role: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    startTransition(async () => {
      const res = await updateProfileAction({ name, image });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMessage("Profile updated.");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl space-y-5 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6"
    >
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-500">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-500">
          {message}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-[var(--foreground)]">Email</label>
        <input
          type="email"
          disabled
          value={email}
          className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--muted-foreground)]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--foreground)]">
          Account Role
        </label>
        <input
          type="text"
          disabled
          value={role}
          className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 font-mono text-sm text-[var(--muted-foreground)]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--foreground)]">Full Name</label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--foreground)]">
          Avatar URL
        </label>
        <input
          type="text"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="https://..."
          className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)] disabled:opacity-50"
      >
        {isPending ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
