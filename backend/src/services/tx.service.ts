import type { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma";
import { toApiTx } from "../mappers/serialize.mapper"; // ← 拡張子  を削除
import { computeAmount, decideStatus } from "./rules.service";

// 気分 → 取引作成
export async function createFromMood(
  valence: "like" | "anger",
  level: 1 | 2 | 3 | 4 | 5,
  note?: string,
) {
  const amount = computeAmount(valence, level);
  const status = decideStatus(valence, amount);
  const type = amount >= 0 ? "DEPOSIT" : "WITHDRAWAL";
  const source = valence === "like" ? "LIKE" : "ANGER";

  return await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.emotionLog.create({
      data: { kind: source, level, note },
    });

    const created = await tx.transaction.create({
      data: {
        type,
        status,
        amount: Math.abs(amount),
        source,
        reason: note,
        executedAt: status === "EXECUTED" ? new Date() : null,
      },
    });

    return created;
  });
}

// 取引一覧（API 形に整形）
export async function listTransactions(limit = 10) {
  const items = await prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  // tx に any 型を明示して暗黙 any を解消
  return items.map((tx: any) => toApiTx(tx));
}

export async function executeTx(id: bigint) {
  const updated = await prisma.transaction.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "EXECUTED", executedAt: new Date() },
  });
  return updated.count;
}

export async function cancelTx(id: bigint) {
  const updated = await prisma.transaction.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "CANCELED" },
  });
  return updated.count;
}
