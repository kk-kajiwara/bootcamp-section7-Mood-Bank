# フロントエンド設計書（Next.js App Router / Tailwind）
*Rev.2025-09-24* / **LINE未使用・sunabarは取得=REAL / 振替=MOCK**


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


## 画面（1ページMVP）
### `/dashboard`
- **残高カード**：ローカル計算の残高（`EXECUTED`のみ集計）＋「sunabar残高 手動更新」ボタン  
- **入力パネル**：`LIKE / ANGER`（トグル）＋ `level(1..5)` + 送信
- **最新10件テーブル**：`type` / `amount` / `status` / `createdAt` /（`pending`には `実行`/`取消`）
- **週次ミニグラフ**：実行済みの合計 **または** 件数（どちらか1種）

## フロント型（API契約準拠）
```ts
export type Valence = 'like' | 'anger';

export interface MoodPost {
  valence: Valence;
  level: 1|2|3|4|5;
  note?: string;
}

export type TxType = 'deposit' | 'withdraw';
export type TxStatus = 'pending' | 'executed' | 'cancelled';

export interface Tx {
  id: string;
  type: TxType;
  amount: number;        // 円の整数
  status: TxStatus;
  source?: 'like' | 'anger';
  reason?: string;
  createdAt: string;     // ISO8601 UTC
  executedAt?: string;
}

export interface Balance {
  accountId: string;
  amount: number;
  currency: 'JPY';
  fetchedAt: string;     // ISO8601 UTC
}
```

## API I/F（fetchラッパ）
- `POST {BASE}/moods` — 入力送信（成功204）
- `GET  {BASE}/transactions?limit=10` — 最新10件
- `POST {BASE}/transactions/:id/execute` — 実行
- `POST {BASE}/transactions/:id/cancel` — 取消
- `GET  {BASE}/sunabar/balance` **または** `GET {BASE}/sunabar/statement`（どちらか一方のみ公開）
- `GET  {BASE}/insights/weekly` — 週次集計

## データ取得戦略（React Query）
- Keys: `['transactions',{limit:10}]`, `['balance']`, `['insights','weekly']`
- Mutations: `usePostMood`, `useExecuteTx`, `useCancelTx`（成功時に該当Queryをinvalidate）
- エラーはToast、読み込みはSkeleton。

## バリデーション（zod）
- `valence` in `'like'|'anger'`
- `level` in `1..5`

## ディレクトリ構成
```
frontend/
  app/dashboard/page.tsx
  _components/
    BalanceCard.tsx
    MoodPanel.tsx
    TxTable.tsx
    MiniChart.tsx
  _lib/api.ts           # fetchラッパ（BASE=NEXT_PUBLIC_API_BASE）
  _lib/queryKeys.ts
  _providers/QueryClientProvider.tsx
  styles/
  public/
  .env.example
  package.json
  tsconfig.json
  next.config.js
```

## 表示ルール
- 金額は `Intl.NumberFormat('ja-JP')` でフォーマット
- `status` が `pending` の行のみ「実行/取消」ボタンを表示
- 残高カードの「sunabar更新」は**手動**のみ（自動ポーリングなし）
