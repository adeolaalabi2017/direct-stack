import { z } from "zod";

export const listingTypeValues = ["BUSINESS", "SAAS", "SERVICE"] as const;

const optionalUrl = z
  .string()
  .trim()
  .url("Please enter a valid URL starting with https:// or http://")
  .optional()
  .or(z.literal(""));

const optionalMediaUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
    "Must be an uploaded path or valid http(s) URL"
  )
  .optional()
  .or(z.literal(""));

export const listingSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(100),
  type: z.enum(listingTypeValues),
  categoryId: z.string().min(1, "Please choose a category"),
  tagline: z.string().trim().min(10, "Tagline must be at least 10 characters").max(160),
  description: z.string().trim().min(30, "Description must be at least 30 characters").max(5000),
  websiteUrl: optionalUrl,
  pricingModel: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid contact email").optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  address: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  state: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  logoUrl: optionalMediaUrl,
  coverImageUrl: optionalMediaUrl,
  tags: z.array(z.string().trim().min(1).max(40)).max(8).optional().default([]),
  saveAsDraft: z.boolean().optional().default(false),
});

export type ListingInput = z.infer<typeof listingSchema>;

export const reviewSchema = z.object({
  listingId: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Minimum rating is 1").max(5, "Maximum rating is 5"),
  comment: z.string().trim().min(10, "Review must be at least 10 characters").max(1500),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(60),
  description: z.string().trim().max(240).optional().or(z.literal("")),
  icon: z.string().trim().max(40).optional().or(z.literal("")),
  type: z.enum(listingTypeValues).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const moderationSchema = z.object({
  listingId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  rejectionReason: z.string().trim().max(500).optional(),
}).refine(
  (data) => data.decision !== "REJECTED" || (data.rejectionReason && data.rejectionReason.length >= 5),
  {
    message: "Please provide a rejection reason (at least 5 characters).",
    path: ["rejectionReason"],
  }
);

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  image: optionalMediaUrl,
});
