"use client";

import { Role, UserStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  createCategoryAction,
  deleteCategoryAction,
  moderateListingAction,
  toggleFeaturedAction,
  toggleUserStatusAction,
  updateUserRoleAction,
} from "@/actions/admin";

export function ModerationActions({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function approve() {
    setError(null);
    startTransition(async () => {
      const res = await moderateListingAction({ listingId, decision: "APPROVED" });
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  function reject(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await moderateListingAction({
        listingId,
        decision: "REJECTED",
        rejectionReason: reason,
      });
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={approve}
          disabled={isPending}
          className="rounded-lg bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          Approve & Publish
        </button>
        <button
          type="button"
          onClick={() => setRejecting((prev) => !prev)}
          disabled={isPending}
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/20 disabled:opacity-50"
        >
          {rejecting ? "Cancel" : "Reject"}
        </button>
      </div>

      {rejecting && (
        <form onSubmit={reject} className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            required
            minLength={5}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for rejection (emailed to owner)..."
            className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Confirm Reject
          </button>
        </form>
      )}
    </div>
  );
}

export function FeaturedToggleButton({
  listingId,
  isFeatured,
}: {
  listingId: string;
  isFeatured: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await toggleFeaturedAction(listingId, !isFeatured);
          router.refresh();
        })
      }
      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
        isFeatured
          ? "bg-amber-500/15 text-amber-500 hover:bg-amber-500/25"
          : "border border-[var(--border)] bg-[var(--panel)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      }`}
    >
      {isFeatured ? "Featured" : "Set Featured"}
    </button>
  );
}

export function UserAdminControls({
  userId,
  currentRole,
  currentStatus,
  isSelf,
}: {
  userId: string;
  currentRole: Role;
  currentStatus: UserStatus;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (isSelf) {
    return (
      <span className="text-xs text-[var(--muted-foreground)]">Current session</span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentRole}
        disabled={isPending}
        onChange={(e) =>
          startTransition(async () => {
            await updateUserRoleAction(userId, e.target.value as Role);
            router.refresh();
          })
        }
        aria-label="User role"
        className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-xs text-[var(--foreground)]"
      >
        <option value="USER">USER</option>
        <option value="OWNER">OWNER</option>
        <option value="ADMIN">ADMIN</option>
      </select>

      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await toggleUserStatusAction(
              userId,
              currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE"
            );
            router.refresh();
          })
        }
        className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
          currentStatus === "ACTIVE"
            ? "border border-red-500/30 bg-red-500/10 text-red-500 hover:bg-red-500/20"
            : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
        }`}
      >
        {currentStatus === "ACTIVE" ? "Suspend" : "Activate"}
      </button>
    </div>
  );
}

export function CreateCategoryForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<string>("");
  const [sortOrder, setSortOrder] = useState("10");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await createCategoryAction({
        name,
        description,
        type: type ? (type as "BUSINESS" | "SAAS" | "SERVICE") : null,
        sortOrder: Number(sortOrder) || 0,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setName("");
      setDescription("");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--panel)] p-5"
    >
      <h2 className="font-display text-sm font-semibold text-[var(--foreground)]">
        Add Category
      </h2>
      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category name"
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        >
          <option value="">All Listing Types</option>
          <option value="SAAS">SaaS & Tools</option>
          <option value="BUSINESS">Businesses</option>
          <option value="SERVICE">Local Services</option>
        </select>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          placeholder="Sort order"
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description..."
          className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-[var(--ring)] focus:bg-[var(--panel)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {isPending ? "Creating..." : "Create Category"}
        </button>
      </div>
    </form>
  );
}

export function DeleteCategoryButton({ categoryId }: { categoryId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="text-right">
      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await deleteCategoryAction(categoryId);
            if (!res.ok) setError(res.error);
            else router.refresh();
          });
        }}
        className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-500 hover:bg-red-500/20 disabled:opacity-50"
      >
        Delete
      </button>
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}
