"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { createReviewAction } from "@/actions/listings";
import { formatDate } from "@/lib/utils";

interface ReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date | string;
  user: {
    id: string;
    name: string;
    image: string | null;
  };
}

interface ReviewSectionProps {
  listingId: string;
  reviews: ReviewItem[];
  currentUserId: string | null;
  isOwner: boolean;
}

export function ReviewSection({
  listingId,
  reviews,
  currentUserId,
  isOwner,
}: ReviewSectionProps) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await createReviewAction({ listingId, rating, comment });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setComment("");
      setSuccess("Your review has been published.");
      router.refresh();
    });
  }

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--panel)] p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[var(--foreground)]">
          Community Reviews ({reviews.length})
        </h2>
      </div>

      {currentUserId && !isOwner ? (
        <form
          onSubmit={handleSubmit}
          className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--foreground)]">
              Leave a rating
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className="p-0.5"
                  aria-label={`Rate ${value} stars`}
                >
                  <Star
                    className={`h-4 w-4 ${
                      value <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-[var(--muted-foreground)]/40"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            required
            placeholder="Share your experience working with or using this listing..."
            className="mt-3 w-full rounded-lg border border-[var(--border)] bg-[var(--panel)] p-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:outline-none"
          />

          {error && <p className="mt-2 text-xs font-medium text-red-500">{error}</p>}
          {success && <p className="mt-2 text-xs font-medium text-emerald-500">{success}</p>}

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-[var(--primary-foreground)] transition hover:bg-[var(--primary-hover)] disabled:opacity-50"
            >
              {isPending ? "Submitting..." : "Post Review"}
            </button>
          </div>
        </form>
      ) : !currentUserId ? (
        <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3.5 text-xs text-[var(--muted-foreground)]">
          <Link href="/sign-in" className="font-semibold text-[var(--primary)] hover:underline">
            Sign in
          </Link>{" "}
          to share a verified review.
        </div>
      ) : null}

      <div className="mt-6 divide-y divide-[var(--border)]">
        {reviews.length === 0 ? (
          <p className="py-3 text-xs text-[var(--muted-foreground)]">
            No reviews yet. Be the first to review this listing.
          </p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[11px] font-semibold text-[var(--foreground)]">
                    {review.user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--foreground)]">
                      {review.user.name}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-[var(--border)]"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                {review.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
