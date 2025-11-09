// src/mappers/serialize.mapper.ts
import { mapSourceToApi, mapStatusToApi, mapTypeToApi } from "./enums.mapper";

/**
 * DB のトランザクション行を API 用の形に変換
 * Prisma 型に依存しない緩い型を定義しておく（まずはビルド優先）
 */
type DbTx = {
  id: number | string | bigint;
  type?: unknown;
  amount: number;
  status?: unknown;
  source?: unknown;
  reason?: string | null;
  createdAt: Date;
  executedAt?: Date | null;
};

export function toApiTx(tx: DbTx) {
  const idStr =
    typeof tx.id === "bigint"
      ? tx.id.toString()
      : typeof tx.id === "number"
        ? String(tx.id)
        : tx.id;

  return {
    id: idStr,
    type: mapTypeToApi(tx.type),
    amount: tx.amount,
    status: mapStatusToApi(tx.status),
    source: mapSourceToApi(tx.source),
    reason: tx.reason ?? undefined,
    createdAt: tx.createdAt instanceof Date ? tx.createdAt.toISOString() : String(tx.createdAt),
    executedAt:
      tx.executedAt instanceof Date
        ? tx.executedAt.toISOString()
        : tx.executedAt == null
          ? undefined
          : String(tx.executedAt),
  };
}
