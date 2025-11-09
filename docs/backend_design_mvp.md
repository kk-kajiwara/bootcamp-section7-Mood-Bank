# バックエンド設計書（Express + Prisma）
*Rev.2025-09-24* / **LINE未使用・sunabarは取得=REAL / 振替=MOCK**

目的：**API契約のワイヤ表現**に正規化してフロントへ提供。DBの真実（Prisma）と外部sunabarを中継。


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


## ランタイム / 主要技術
- Node 20 / Express / Prisma / PostgreSQL（Supabase/Neon）
- zod（入力バリデーション）、winston（ログ）、helmet & cors（最低限セキュリティ）
- sunabar（HTTPクライアント）— **残高 or 明細のどちらか一方**のみ採用（`.env`で選択）。

## .env（例）
```
DATABASE_URL=postgresql://...
PORT=3001
SUNABAR_MODE=balance            # balance | statement
SUNABAR_API_BASE=...
SUNABAR_API_KEY=...
SUNABAR_TIMEOUT_MS=5000
RULE_PENDING_THRESHOLD=300      # 絶対額が閾値以上→PENDING
RULE_LIKE_UNIT=100
RULE_ANGER_UNIT=100
```

## 主要エンドポイント（API契約準拠）
- `POST /api/v1/moods` — 入力: `valence: 'like'|'anger'`, `level: 1..5` → ルール適用で `Transaction` 生成
- `GET  /api/v1/transactions?limit=10` — 最新10件（降順）
- `POST /api/v1/transactions/:id/execute` — `PENDING → EXECUTED`
- `POST /api/v1/transactions/:id/cancel` — `PENDING → CANCELLED`
- `GET  /api/v1/sunabar/balance` — **REAL**（失敗時MOCK） / `SUNABAR_MODE=balance` のとき
- `GET  /api/v1/sunabar/statement` — **REAL**（失敗時MOCK） / `SUNABAR_MODE=statement` のとき
- `GET  /api/v1/insights/weekly` — 実行済みの合計 or 件数の週次集計

## ディレクトリ構成
```
server/
  src/
    app.ts
    index.ts
    routes/
      moods.route.ts
      transactions.route.ts
      sunabar.route.ts
      insights.route.ts
    services/
      rules.service.ts
      tx.service.ts
      sunabar.service.ts
      insights.service.ts
    db/
      prisma.ts
      repositories/
        tx.repo.ts
        rule.repo.ts
        emotion.repo.ts
    mappers/
      enums.mapper.ts      # DB⇄API（EXECUTED↔executed 等）
      serialize.mapper.ts  # BigInt→string, Date→ISO
    validators/
      moods.schema.ts
    middlewares/
      error.middleware.ts
      cors.middleware.ts
      helmet.middleware.ts
    utils/
      logger.ts
  prisma/
    schema.prisma
  package.json
  tsconfig.json
  .env.example
```

## バリデーション（zod）
- `valence`: `'like'|'anger'`
- `level`: 整数 `1..5`
- エラー時は `400`（`{ error: { code, message } }`）

## ルール適用（擬似コード）
```ts
const likeUnit = RULE_LIKE_UNIT;    // 100
const angerUnit = RULE_ANGER_UNIT;  // 100
const threshold = RULE_PENDING_THRESHOLD; // 300
const amt = valence === 'like' ? likeUnit*level : angerUnit*level;
const type = valence === 'like' ? 'DEPOSIT' : 'WITHDRAWAL';
const isPending = Math.abs(amt) >= threshold and valence === 'anger';
await prisma.transaction.create({
  data: {
    type, amount: amt, status: isPending ? 'PENDING' : 'EXECUTED',
    source: valence === 'like' ? 'LIKE' : 'ANGER'
  }
});
```

## 状態遷移と整合性
- `execute` / `cancel` は **条件付きUPDATE**：`WHERE id=? AND status='PENDING'`  
  - 更新0件 → `409 Conflict` を返す（多重クリック/状態不整合検知）。

## sunabar 取得（REAL with fallback）
- `SUNABAR_MODE=balance` の場合のみ `/sunabar/balance` を公開（`statement`は非公開）、逆も同様。  
- 失敗時：MOCKデータを返却し **デモ継続**（ログにWARN）。

## Insights（週次）
- 直近7日で `EXECUTED` の合計 or 件数を日別集計して返却。

## テスト
- `/moods`: like/anger & 境界（level=1/5、threshold=300 ぴったり）
- `/transactions/:id/execute|cancel`: 状態遷移、409
- `/sunabar/*`: 正規化・fallback動作
