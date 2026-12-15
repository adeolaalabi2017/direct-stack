import { describe, expect, it } from "vitest";
import { formatCurrency, formatListingType, slugify } from "@/lib/utils";

describe("utils", () => {
  it("slugifies titles cleanly", () => {
    expect(slugify("PulseDeploy Cloud & CI/CD!")).toBe("pulsedeploy-cloud-cicd");
    expect(slugify("  Northstar   Studio  ")).toBe("northstar-studio");
  });

  it("formats cents to currency", () => {
    expect(formatCurrency(4900)).toBe("$49.00");
    expect(formatCurrency(2900, "usd")).toBe("$29.00");
  });

  it("formats listing types", () => {
    expect(formatListingType("SAAS")).toBe("SaaS & Tool");
    expect(formatListingType("BUSINESS")).toBe("Business");
    expect(formatListingType("SERVICE")).toBe("Local Service");
  });
});
