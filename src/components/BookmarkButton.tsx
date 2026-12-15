"use client";

import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { useState, useTransition } from "react";
import { toggleBookmarkAction } from "@/actions/listings";

interface BookmarkButtonProps {
  listingId: string;
  initialBookmarked: boolean;
  isAuthenticated: boolean;
}

export function BookmarkButton({
  listingId,
  initialBookmarked,
  isAuthenticated,
}: BookmarkButtonProps) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!isAuthenticated) {
      router.push("/sign-in");
      return;
    }

    startTransition(async () => {
      const res = await toggleBookmarkAction(listingId);
      if (res.ok) {
        setBookmarked(res.bookmarked);
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
        bookmarked
          ? "border-[var(--primary)] bg-[var(--primary)]/15 text-[var(--primary)]"
          : "border-[var(--border)] bg-[var(--panel)] text-[var(--foreground)] hover:border-[var(--ring)]"
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-[var(--primary)]" : ""}`} />
      <span>{bookmarked ? "Saved" : "Save"}</span>
    </button>
  );
}
