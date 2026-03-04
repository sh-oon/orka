import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

const PLANS = [
  {
    name: 'Free',
    slug: 'free',
    description: '기본 무료 플랜',
    dailyLimit: 20,
    monthlyLimit: 200,
    isDefault: true,
    sortOrder: 0,
  },
  {
    name: 'Pro',
    slug: 'pro',
    description: '프로 사용자를 위한 플랜',
    dailyLimit: 100,
    monthlyLimit: 3000,
    isDefault: false,
    sortOrder: 1,
  },
  {
    name: 'Enterprise',
    slug: 'enterprise',
    description: '기업용 대규모 플랜',
    dailyLimit: 1000,
    monthlyLimit: 30000,
    isDefault: false,
    sortOrder: 2,
  },
];

async function main() {
  console.log('Seeding plans...');

  // Upsert plans
  const planRecords = [];
  for (const plan of PLANS) {
    const record = await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        description: plan.description,
        dailyLimit: plan.dailyLimit,
        monthlyLimit: plan.monthlyLimit,
        isDefault: plan.isDefault,
        sortOrder: plan.sortOrder,
      },
      create: plan,
    });
    planRecords.push(record);
    console.log(`  Plan "${record.name}" (${record.id})`);
  }

  const freePlan = planRecords.find((p) => p.slug === 'free');
  if (!freePlan) {
    throw new Error('Free plan not found');
  }

  // Assign existing users without a plan to the Free plan
  const updated = await prisma.user.updateMany({
    where: { planId: null },
    data: { planId: freePlan.id },
  });
  console.log(`  Assigned ${updated.count} users to Free plan`);

  // Assign all agents to all plans
  const agents = await prisma.agent.findMany({ select: { id: true } });
  for (const plan of planRecords) {
    for (const agent of agents) {
      await prisma.planAgent.upsert({
        where: {
          planId_agentId: { planId: plan.id, agentId: agent.id },
        },
        update: {},
        create: { planId: plan.id, agentId: agent.id },
      });
    }
  }
  console.log(`  Assigned ${agents.length} agents to all ${planRecords.length} plans`);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
