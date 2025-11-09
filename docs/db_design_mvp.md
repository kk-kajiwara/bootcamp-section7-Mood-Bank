# DB設計書（PostgreSQL / Prisma）
*Rev.2025-09-24* / **LINE未使用・sunabarは取得=REAL / 振替=MOCK**

本設計は **MVP（2日）** 用：感情入力（like/anger + level 1..5）→ ルール適用 → 取引（PENDING/EXECUTED/CANCELLED）。  
sunabarは **残高 or 明細** の片方のみ取得（.envで切替）。失敗時は **MOCKフォールバック**。


### 共同ルール（DB ⇄ API/FE 正規化）
| 項目 | DBの表現 | API/フロントの表現 |
|---|---|---|
| 取引タイプ | `DEPOSIT` / `WITHDRAWAL` | `"deposit"` / `"withdraw"` |
| 取引ステータス | `PENDING` / `EXECUTED` / `CANCELED` | `"pending"` / `"executed"` / `"cancelled"` |
| 感情種別 | `LIKE` / `ANGER` | `"like"` / `"anger"`（入力） → APIでは `valence: 'like'|'anger'` |
| 感情レベル | `level: Int (1..5)` | 同じ（zodで 1..5 バリデーション） |
| ID 型 | `BigInt` | **文字列**（APIレスポンスで `toString()`） |
| 日時 | `DateTime(UTC)` | **ISO8601 UTC** |
| 金額 | `Int(円)` | **整数（円）** |


## エンティティ

### `Transaction`
- 取引の実体。like/angerにより入出金（deposit/withdraw）を表す。
- **ステータス**：`PENDING`（保留）→ `EXECUTED`（実行済み） or `CANCELED`（取消）。

| カラム | 型 | 必須 | 説明 |
|---|---|:--:|---|
| `id` | BigInt (PK) | ✓ | 連番 |
| `type` | Enum `TxType` | ✓ | `DEPOSIT` / `WITHDRAWAL` |
| `status` | Enum `TxStatus` | ✓ | `PENDING` / `EXECUTED` / `CANCELED` |
| `amount` | Int | ✓ | 円の整数 |
| `source` | Enum `TxSource` | ✓ | `LIKE` / `ANGER` |
| `reason` | Text |  | 任意メモ |
| `createdAt` | DateTime | ✓ | 生成UTC |
| `executedAt` | DateTime |  | 実行UTC（EXECUTED時にセット） |

### `EmotionLog`
- 画面からの入力を記録（Webhook代替）。

| カラム | 型 | 必須 | 説明 |
|---|---|:--:|---|
| `id` | BigInt (PK) | ✓ | 連番 |
| `kind` | Enum `EmotionType` | ✓ | `LIKE` / `ANGER` |
| `level` | Int | ✓ | 1..5 |
| `note` | Text |  | 任意 |
| `createdAt` | DateTime | ✓ | 生成UTC |

### `Rule`（単一レコード想定）
| カラム | 型 | 必須 | 説明 |
|---|---|:--:|---|
| `id` | BigInt (PK) | ✓ | 1件想定 |
| `likeUnit` | Int | ✓ | 100（既定） |
| `angerUnit` | Int | ✓ | 100（既定） |
| `pendingThreshold` | Int | ✓ | 300（既定。絶対額がこの値以上でPENDING） |

## Prisma スキーマ（抜粋）
```prisma
enum TxType { DEPOSIT, WITHDRAWAL }
enum TxStatus { PENDING, EXECUTED, CANCELED }
enum TxSource { LIKE, ANGER }
enum EmotionType { LIKE, ANGER }

model Transaction {
  id          BigInt     @id @default(autoincrement())
  type        TxType
  status      TxStatus
  amount      Int
  source      TxSource
  reason      String?
  createdAt   DateTime   @default(now())
  executedAt  DateTime?
}

model EmotionLog {
  id        BigInt      @id @default(autoincrement())
  kind      EmotionType
  level     Int
  note      String?
  createdAt DateTime     @default(now())
}

model Rule {
  id                BigInt @id @default(autoincrement())
  likeUnit          Int    @default(100)
  angerUnit         Int    @default(100)
  pendingThreshold  Int    @default(300)
}
```

## 残高（ローカル計算）
- `EXECUTED` のみを集計対象。  
- `DEPOSIT` は `+amount`、`WITHDRAWAL` は `-amount` として合算。

## インデックス（任意）
- `Transaction(createdAt DESC)`、`Transaction(status)`、`EmotionLog(createdAt DESC)`

## シード（例）
- `Rule`: likeUnit=100, angerUnit=100, pendingThreshold=300
- `Transaction`: 適当な `EXECUTED` 3件 + `PENDING` 2件
