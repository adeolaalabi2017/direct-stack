import { describe, expect, it } from "vitest";
import { categorySchema, listingSchema, moderationSchema, reviewSchema } from "@/lib/validators";

describe("validators", () => {
  it("validates a complete listing payload", () => {
    const result = listingSchema.safeParse({
      title: "PulseDeploy",
      type: "SAAS",
      categoryId: "cat_123",
      tagline: "Zero-config preview environments for full-stack teams.",
      description:
        "PulseDeploy provisions isolated preview URLs on every pull request with database branching and instant rollbacks.",
      websiteUrl: "https://pulsedeploy.example.com",
      tags: ["API Ready", "Freemium"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects listing with too short description or invalid URL", () => {
    const result = listingSchema.safeParse({
      title: "X",
      type: "SAAS",
      categoryId: "cat_123",
      tagline: "Short",
      description: "Too short",
      websiteUrl: "not-a-url",
    });
    expect(result.success).toBe(false);
  });

  it("requires a rejection reason when rejecting a listing", () => {
    const missingReason = moderationSchema.safeParse({
      listingId: "list_1",
      decision: "REJECTED",
    });
    expect(missingReason.success).toBe(false);

    const withReason = moderationSchema.safeParse({
      listingId: "list_1",
      decision: "REJECTED",
      rejectionReason: "Website URL is unreachable.",
    });
    expect(withReason.success).toBe(true);
  });

  it("validates reviews within 1-5 rating range", () => {
    expect(
      reviewSchema.safeParse({
        listingId: "list_1",
        rating: 5,
        comment: "Fantastic service and fast support.",
      }).success
    ).toBe(true);

    expect(
      reviewSchema.safeParse({
        listingId: "list_1",
        rating: 6,
        comment: "Out of bounds rating.",
      }).success
    ).toBe(false);
  });

  it("validates categories", () => {
    expect(
      categorySchema.safeParse({
        name: "Developer Tools",
        type: "SAAS",
        sortOrder: 1,
      }).success
    ).toBe(true);
  });
});
