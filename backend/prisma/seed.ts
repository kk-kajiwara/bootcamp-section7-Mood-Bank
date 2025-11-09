/// <reference types="node" />
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  await prisma.rule.upsert({
    where: { id: BigInt(1) },
    update: {},
    create: { likeUnit: 100, angerUnit: 100, pendingThreshold: 300 },
  });

  await prisma.transaction.createMany({
    data: [
      {
        type: "DEPOSIT",
        status: "EXECUTED",
        amount: 200,
        source: "LIKE",
        createdAt: new Date(),
        executedAt: new Date(),
      },
      {
        type: "WITHDRAWAL",
        status: "EXECUTED",
        amount: 100,
        source: "ANGER",
        createdAt: new Date(),
        executedAt: new Date(),
      },
      {
        type: "DEPOSIT",
        status: "EXECUTED",
        amount: 500,
        source: "LIKE",
        createdAt: new Date(),
        executedAt: new Date(),
      },
      {
        type: "WITHDRAWAL",
        status: "PENDING",
        amount: 400,
        source: "ANGER",
        createdAt: new Date(),
      },
      {
        type: "WITHDRAWAL",
        status: "PENDING",
        amount: 300,
        source: "ANGER",
        createdAt: new Date(),
      },
    ],
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
