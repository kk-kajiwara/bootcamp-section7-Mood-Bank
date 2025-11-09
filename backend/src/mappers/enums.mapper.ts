// src/mappers/enums.mapper.ts
/**
 * API 側に返す enum 文字列への安全なマッピング。
 * ひとまず「来た値を文字列化して返す」だけにして
 * Prisma の列挙型に依存しない実装にします。
 * 後で必要に応じて厳密なマッピングに差し替え可。
 */

function toStrOrUndef(v: unknown): string | undefined {
  if (v === null || v === undefined) return undefined;
  return String(v);
}

export function mapTypeToApi(v: unknown): string | undefined {
  return toStrOrUndef(v);
}

export function mapStatusToApi(v: unknown): string | undefined {
  return toStrOrUndef(v);
}

export function mapSourceToApi(v: unknown): string | undefined {
  return toStrOrUndef(v);
}
