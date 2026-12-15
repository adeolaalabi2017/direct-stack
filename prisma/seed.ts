import { PrismaClient, ListingStatus, ListingType, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Direct Stack database...");

  // 1. Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@directstack.dev" },
    update: { role: Role.ADMIN },
    create: {
      email: "admin@directstack.dev",
      name: "Direct Stack Admin",
      role: Role.ADMIN,
      emailVerified: true,
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: "founder@example.com" },
    update: { role: Role.OWNER },
    create: {
      email: "founder@example.com",
      name: "Alex Rivera",
      role: Role.OWNER,
      emailVerified: true,
    },
  });

  // 2. Categories across Business, SaaS & Tools, and Local Services
  const categoriesData = [
    {
      name: "Developer Tools",
      slug: "developer-tools",
      description: "APIs, SDKs, CI/CD platforms, and engineering productivity tools.",
      icon: "Code2",
      type: ListingType.SAAS,
      sortOrder: 1,
    },
    {
      name: "AI & Automation",
      slug: "ai-automation",
      description: "Workflow automation, copilots, and intelligent data platforms.",
      icon: "Sparkles",
      type: ListingType.SAAS,
      sortOrder: 2,
    },
    {
      name: "Design & Creative",
      slug: "design-creative",
      description: "UI systems, prototyping suites, and brand studios.",
      icon: "Palette",
      type: ListingType.SAAS,
      sortOrder: 3,
    },
    {
      name: "B2B Agencies",
      slug: "b2b-agencies",
      description: "Product studios, growth agencies, and technical consultancies.",
      icon: "Building2",
      type: ListingType.BUSINESS,
      sortOrder: 4,
    },
    {
      name: "Legal & Accounting",
      slug: "legal-accounting",
      description: "Startup legal counsel, bookkeeping, and fractional CFO firms.",
      icon: "Scale",
      type: ListingType.BUSINESS,
      sortOrder: 5,
    },
    {
      name: "Home & Trades",
      slug: "home-trades",
      description: "Licensed electricians, solar installers, and modern home contractors.",
      icon: "Wrench",
      type: ListingType.SERVICE,
      sortOrder: 6,
    },
    {
      name: "Health & Wellness",
      slug: "health-wellness",
      description: "Independent clinics, physical therapy, and fitness studios.",
      icon: "HeartPulse",
      type: ListingType.SERVICE,
      sortOrder: 7,
    },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = record.id;
  }

  // 3. Tags
  const tagNames = [
    "Open Source",
    "Verified",
    "API Ready",
    "Remote",
    "24/7 Support",
    "Freemium",
    "Enterprise",
    "Local Favorite",
  ];

  const tags: Record<string, string> = {};
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const record = await prisma.tag.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
    tags[slug] = record.id;
  }

  // 4. Sample Listings
  const listingsData = [
    {
      title: "PulseDeploy",
      slug: "pulsedeploy",
      type: ListingType.SAAS,
      categorySlug: "developer-tools",
      tagline: "Zero-config preview environments and instant rollbacks for full-stack teams.",
      description:
        "PulseDeploy connects to your Git repository and provisions isolated preview URLs on every pull request. Built-in database branching, edge logs, and one-click production rollbacks help teams ship faster with confidence.",
      websiteUrl: "https://pulsedeploy.example.com",
      pricingModel: "Freemium · From $19/mo",
      email: "hello@pulsedeploy.example.com",
      city: "San Francisco",
      state: "CA",
      country: "USA",
      status: ListingStatus.APPROVED,
      isFeatured: true,
      featuredUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      tagSlugs: ["api-ready", "freemium", "verified"],
    },
    {
      title: "Northstar Product Studio",
      slug: "northstar-product-studio",
      type: ListingType.BUSINESS,
      categorySlug: "b2b-agencies",
      tagline: "Senior design and Next.js engineering partner for seed-to-Series B startups.",
      description:
        "Northstar embeds directly with founders to ship flagship web applications, design systems, and conversion-focused marketing sites in 4-week sprints.",
      websiteUrl: "https://northstarstudio.example.com",
      pricingModel: "Retainer · From $8,000/mo",
      email: "team@northstarstudio.example.com",
      city: "Austin",
      state: "TX",
      country: "USA",
      status: ListingStatus.APPROVED,
      isFeatured: true,
      featuredUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      tagSlugs: ["remote", "verified", "enterprise"],
    },
    {
      title: "VoltCraft Electrical & Solar",
      slug: "voltcraft-electrical-solar",
      type: ListingType.SERVICE,
      categorySlug: "home-trades",
      tagline: "Licensed residential EV charger, panel upgrade, and solar storage specialists.",
      description:
        "Serving Greater Seattle with transparent upfront quotes, same-week scheduling, and a 10-year workmanship warranty on all electrical and battery installations.",
      websiteUrl: "https://voltcraft.example.com",
      pricingModel: "Free On-Site Estimate",
      email: "dispatch@voltcraft.example.com",
      phone: "+1 (206) 555-0148",
      city: "Seattle",
      state: "WA",
      country: "USA",
      status: ListingStatus.APPROVED,
      isFeatured: false,
      tagSlugs: ["local-favorite", "verified"],
    },
    {
      title: "LedgerFlow AI",
      slug: "ledgerflow-ai",
      type: ListingType.SAAS,
      categorySlug: "ai-automation",
      tagline: "Automated invoice reconciliation and multi-entity expense categorization.",
      description:
        "Connect bank feeds, Stripe payouts, and vendor bills into one audit-ready ledger. Designed for lean finance teams closing books in hours instead of days.",
      websiteUrl: "https://ledgerflow.example.com",
      pricingModel: "Paid · $49/mo",
      email: "support@ledgerflow.example.com",
      city: "New York",
      state: "NY",
      country: "USA",
      status: ListingStatus.APPROVED,
      isFeatured: false,
      tagSlugs: ["api-ready", "enterprise"],
    },
    {
      title: "Harborline Physical Therapy",
      slug: "harborline-physical-therapy",
      type: ListingType.SERVICE,
      categorySlug: "health-wellness",
      tagline: "Evidence-based orthopedic rehab and sports recovery clinic.",
      description:
        "One-on-one 60-minute sessions with board-certified physical therapists, movement screening, and personalized return-to-sport programming.",
      websiteUrl: "https://harborlinept.example.com",
      pricingModel: "Insurance & Direct Pay",
      email: "care@harborlinept.example.com",
      phone: "+1 (617) 555-0192",
      city: "Boston",
      state: "MA",
      country: "USA",
      status: ListingStatus.PENDING,
      isFeatured: false,
      tagSlugs: ["local-favorite"],
    },
  ];

  for (const item of listingsData) {
    const { categorySlug, tagSlugs, ...rest } = item;
    await prisma.listing.upsert({
      where: { slug: rest.slug },
      update: {},
      create: {
        ...rest,
        ownerId: owner.id,
        categoryId: categories[categorySlug],
        publishedAt: rest.status === ListingStatus.APPROVED ? new Date() : null,
        tags: {
          connect: tagSlugs.map((slug) => ({ id: tags[slug] })),
        },
      },
    });
  }

  console.log(`Seeded admin (${admin.email}), owner (${owner.email}), ${categoriesData.length} categories, and ${listingsData.length} listings.`);
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
