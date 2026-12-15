"use server";

import { ListingStatus, Role, UserStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sendListingModerationEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { categorySchema, moderationSchema } from "@/lib/validators";

export async function moderateListingAction(rawInput: {
  listingId: string;
  decision: "APPROVED" | "REJECTED";
  rejectionReason?: string;
}) {
  const admin = await requireAdmin();
  const parsed = moderationSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid moderation input.",
    };
  }

  const { listingId, decision, rejectionReason } = parsed.data;
  const listing = await prisma.listing.update({
    where: { id: listingId },
    data: {
      status: decision === "APPROVED" ? ListingStatus.APPROVED : ListingStatus.REJECTED,
      publishedAt: decision === "APPROVED" ? new Date() : undefined,
      rejectionReason: decision === "REJECTED" ? rejectionReason : null,
    },
    include: {
      owner: { select: { email: true, name: true } },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: `LISTING_${decision}`,
      targetType: "Listing",
      targetId: listing.id,
      metadata: { title: listing.title, rejectionReason: rejectionReason || null },
    },
  });

  await sendListingModerationEmail({
    to: listing.owner.email,
    ownerName: listing.owner.name,
    listingTitle: listing.title,
    listingSlug: listing.slug,
    decision,
    rejectionReason,
  });

  revalidatePath("/admin/moderation");
  revalidatePath("/admin/listings");
  revalidatePath("/directory");
  revalidatePath("/");

  return { ok: true as const };
}

export async function toggleFeaturedAction(listingId: string, isFeatured: boolean) {
  const admin = await requireAdmin();

  const listing = await prisma.listing.update({
    where: { id: listingId },
    data: {
      isFeatured,
      featuredUntil: isFeatured ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) : null,
    },
    select: { id: true, title: true, slug: true },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: isFeatured ? "LISTING_FEATURED" : "LISTING_UNFEATURED",
      targetType: "Listing",
      targetId: listing.id,
      metadata: { title: listing.title },
    },
  });

  revalidatePath("/admin/listings");
  revalidatePath("/directory");
  revalidatePath("/");

  return { ok: true as const };
}

export async function updateUserRoleAction(userId: string, role: Role) {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    return { ok: false as const, error: "You cannot change your own admin role." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "USER_ROLE_UPDATED",
      targetType: "User",
      targetId: userId,
      metadata: { role },
    },
  });

  revalidatePath("/admin/users");
  return { ok: true as const };
}

export async function toggleUserStatusAction(userId: string, status: UserStatus) {
  const admin = await requireAdmin();
  if (userId === admin.id) {
    return { ok: false as const, error: "You cannot suspend your own account." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { status },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: status === "SUSPENDED" ? "USER_SUSPENDED" : "USER_REACTIVATED",
      targetType: "User",
      targetId: userId,
    },
  });

  revalidatePath("/admin/users");
  return { ok: true as const };
}

export async function createCategoryAction(rawInput: {
  name: string;
  description?: string;
  icon?: string;
  type?: "BUSINESS" | "SAAS" | "SERVICE" | null;
  sortOrder?: number;
}) {
  const admin = await requireAdmin();
  const parsed = categorySchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message || "Invalid category fields.",
    };
  }

  const slug = slugify(parsed.data.name);
  if (!slug) {
    return { ok: false as const, error: "Category name must contain alphanumeric characters." };
  }

  const existing = await prisma.category.findUnique({ where: { slug } });
  if (existing) {
    return { ok: false as const, error: "A category with this slug already exists." };
  }

  const category = await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      icon: parsed.data.icon || "Folder",
      type: parsed.data.type ?? null,
      sortOrder: parsed.data.sortOrder,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "CATEGORY_CREATED",
      targetType: "Category",
      targetId: category.id,
      metadata: { name: category.name, slug: category.slug },
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/directory");
  revalidatePath("/");

  return { ok: true as const };
}

export async function deleteCategoryAction(categoryId: string) {
  const admin = await requireAdmin();

  const count = await prisma.listing.count({ where: { categoryId } });
  if (count > 0) {
    return {
      ok: false as const,
      error: `Cannot delete category with ${count} active listing(s). Reassign them first.`,
    };
  }

  await prisma.category.delete({ where: { id: categoryId } });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "CATEGORY_DELETED",
      targetType: "Category",
      targetId: categoryId,
    },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/directory");
  revalidatePath("/");

  return { ok: true as const };
}
