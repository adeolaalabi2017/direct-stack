"use server";

import { ListingStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { listingSchema, reviewSchema, type ListingInput } from "@/lib/validators";

async function generateUniqueListingSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugify(title) || "listing";
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.listing.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeId) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

async function resolveTagIds(tagNames: string[]) {
  const cleanNames = Array.from(
    new Set(tagNames.map((t) => t.trim()).filter((t) => t.length > 0))
  ).slice(0, 8);

  const ids: { id: string }[] = [];
  for (const name of cleanNames) {
    const slug = slugify(name);
    if (!slug) continue;
    const tag = await prisma.tag.upsert({
      where: { slug },
      update: {},
      create: { name, slug },
      select: { id: true },
    });
    ids.push({ id: tag.id });
  }
  return ids;
}

export async function createListingAction(rawInput: ListingInput) {
  const user = await requireUser();
  const parsed = listingSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid listing fields.",
    };
  }

  const data = parsed.data;
  const slug = await generateUniqueListingSlug(data.title);
  const tagConnections = await resolveTagIds(data.tags);
  const status = data.saveAsDraft ? ListingStatus.DRAFT : ListingStatus.PENDING;

  const listing = await prisma.listing.create({
    data: {
      ownerId: user.id,
      categoryId: data.categoryId,
      type: data.type,
      title: data.title,
      slug,
      tagline: data.tagline,
      description: data.description,
      websiteUrl: data.websiteUrl || null,
      pricingModel: data.pricingModel || null,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      country: data.country || null,
      logoUrl: data.logoUrl || null,
      coverImageUrl: data.coverImageUrl || null,
      status,
      tags: { connect: tagConnections },
    },
  });

  if (user.role === "USER") {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: "OWNER" },
    });
  }

  revalidatePath("/dashboard/listings");
  revalidatePath("/admin/moderation");
  revalidatePath("/directory");

  return { ok: true as const, listingId: listing.id, slug: listing.slug };
}

export async function updateListingAction(listingId: string, rawInput: ListingInput) {
  const user = await requireUser();
  const existing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { id: true, ownerId: true, status: true, slug: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Listing not found." };
  }

  if (existing.ownerId !== user.id && user.role !== "ADMIN") {
    return { ok: false as const, error: "You do not have permission to edit this listing." };
  }

  const parsed = listingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid listing fields.",
    };
  }

  const data = parsed.data;
  const tagConnections = await resolveTagIds(data.tags);

  let nextStatus = existing.status;
  if (data.saveAsDraft) {
    nextStatus = ListingStatus.DRAFT;
  } else if (existing.status === ListingStatus.DRAFT || existing.status === ListingStatus.REJECTED) {
    nextStatus = ListingStatus.PENDING;
  }

  const updated = await prisma.listing.update({
    where: { id: listingId },
    data: {
      categoryId: data.categoryId,
      type: data.type,
      title: data.title,
      tagline: data.tagline,
      description: data.description,
      websiteUrl: data.websiteUrl || null,
      pricingModel: data.pricingModel || null,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      state: data.state || null,
      country: data.country || null,
      logoUrl: data.logoUrl || null,
      coverImageUrl: data.coverImageUrl || null,
      status: nextStatus,
      rejectionReason: nextStatus === ListingStatus.PENDING ? null : undefined,
      tags: { set: tagConnections },
    },
  });

  revalidatePath("/dashboard/listings");
  revalidatePath(`/listings/${updated.slug}`);
  revalidatePath("/directory");
  revalidatePath("/admin/moderation");

  return { ok: true as const, listingId: updated.id, slug: updated.slug };
}

export async function deleteListingAction(listingId: string) {
  const user = await requireUser();
  const existing = await prisma.listing.findUnique({
    where: { id: listingId },
    select: { id: true, ownerId: true, slug: true },
  });

  if (!existing) {
    return { ok: false as const, error: "Listing not found." };
  }

  if (existing.ownerId !== user.id && user.role !== "ADMIN") {
    return { ok: false as const, error: "Unauthorized." };
  }

  await prisma.listing.delete({ where: { id: listingId } });

  revalidatePath("/dashboard/listings");
  revalidatePath("/admin/listings");
  revalidatePath("/directory");

  return { ok: true as const };
}

export async function toggleBookmarkAction(listingId: string) {
  const user = await requireUser();

  const existing = await prisma.bookmark.findUnique({
    where: {
      userId_listingId: {
        userId: user.id,
        listingId,
      },
    },
  });

  if (existing) {
    await prisma.bookmark.delete({
      where: {
        userId_listingId: {
          userId: user.id,
          listingId,
        },
      },
    });
    revalidatePath("/dashboard/bookmarks");
    return { ok: true as const, bookmarked: false };
  }

  await prisma.bookmark.create({
    data: { userId: user.id, listingId },
  });
  revalidatePath("/dashboard/bookmarks");
  return { ok: true as const, bookmarked: true };
}

export async function createReviewAction(rawInput: {
  listingId: string;
  rating: number;
  comment: string;
}) {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid review input.",
    };
  }

  const listing = await prisma.listing.findUnique({
    where: { id: parsed.data.listingId },
    select: { id: true, slug: true, ownerId: true },
  });

  if (!listing) {
    return { ok: false as const, error: "Listing not found." };
  }

  if (listing.ownerId === user.id) {
    return { ok: false as const, error: "Owners cannot review their own listing." };
  }

  await prisma.review.upsert({
    where: {
      listingId_userId: {
        listingId: listing.id,
        userId: user.id,
      },
    },
    update: {
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
    create: {
      listingId: listing.id,
      userId: user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
  });

  revalidatePath(`/listings/${listing.slug}`);
  return { ok: true as const };
}
