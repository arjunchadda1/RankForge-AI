import { PlanTier, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.plan.upsert({
    where: { code: "FREE" },
    update: {
      name: "Free",
      tier: PlanTier.FREE,
      priceMonthlyCents: 0,
      aiTokenLimit: 100_000,
      projectLimit: 3,
      keywordLimit: 100,
      overageRateCents: null
    },
    create: {
      code: "FREE",
      name: "Free",
      tier: PlanTier.FREE,
      priceMonthlyCents: 0,
      aiTokenLimit: 100_000,
      projectLimit: 3,
      keywordLimit: 100
    }
  });

  await prisma.plan.upsert({
    where: { code: "PRO" },
    update: {
      name: "Pro",
      tier: PlanTier.PRO,
      priceMonthlyCents: 7900,
      aiTokenLimit: 1_000_000,
      projectLimit: 30,
      keywordLimit: 2_500,
      overageRateCents: 8
    },
    create: {
      code: "PRO",
      name: "Pro",
      tier: PlanTier.PRO,
      priceMonthlyCents: 7900,
      aiTokenLimit: 1_000_000,
      projectLimit: 30,
      keywordLimit: 2_500,
      overageRateCents: 8,
      stripePriceId: process.env.STRIPE_PRICE_PRO || null
    }
  });

  await prisma.plan.upsert({
    where: { code: "ENTERPRISE" },
    update: {
      name: "Enterprise",
      tier: PlanTier.ENTERPRISE,
      priceMonthlyCents: 29900,
      aiTokenLimit: 10_000_000,
      projectLimit: -1,
      keywordLimit: -1,
      overageRateCents: 5
    },
    create: {
      code: "ENTERPRISE",
      name: "Enterprise",
      tier: PlanTier.ENTERPRISE,
      priceMonthlyCents: 29900,
      aiTokenLimit: 10_000_000,
      projectLimit: -1,
      keywordLimit: -1,
      overageRateCents: 5,
      stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE || null
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
