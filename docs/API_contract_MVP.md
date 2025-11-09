# API契約書（Frontend ⇄ Express / Express ⇄ DB・sunabar）
*Rev.2025-09-24* / **LINE未使用・sunabarは取得=REAL / 振替=MOCK**  
**Single Source of Truth**：フロント/バックは本契約に準拠して実装すること。

---

## 0. 共通仕様
- **Base URL**: `/api/v1`
- **Content-Type**: `application/json; charset=utf-8`
- **認証**: なし（学習MVP）
- **時刻**: **ISO8601 UTC**（例: `2025-09-24T00:00:00Z`）
- **金額**: **整数（円）**
- **ID**: APIは **string**（DBでは BigInt）
- **エラー共通形式**
```json
{ "error": { "code": "BadRequest", "message": "..." } }
```
- **HTTPステータス**: `200/204/400/404/409/500`
- **安定運用**: sunabarは **残高 or 明細の**どちらか一方のみ公開。失敗時は **MOCKフォールバック**。

### 正規化（DB ⇄ API/FE）
| 項目 | DBの表現 | API/フロントの表現 |
|---|---|---|
| 取引タイプ | `DEPOSIT` / `WITHDRAWAL` | `"deposit"` / `"withdraw"` |
| 取引ステータス | `PENDING` / `EXECUTED` / `CANCELED` | `"pending"` / `"executed"` / `"cancelled"` |
| 感情 | `LIKE` / `ANGER` | `"like"` / `"anger"` |
| ID型 | `BigInt` | **string**（`toString()` で返却） |
| 日時 | `DateTime(UTC)` | **ISO8601 UTC** |

---

## 1. モデル（型）
```ts
export type Valence = 'like' | 'anger';
export type TxType = 'deposit' | 'withdraw';
export type TxStatus = 'pending' | 'executed' | 'cancelled';

export interface MoodPost {
  valence: Valence;        // 'like' | 'anger'
  level: 1|2|3|4|5;        // 1..5
  note?: string;
}

export interface Tx {
  id: string;              // DB BigInt → string
  type: TxType;            // 'deposit' | 'withdraw'
  amount: number;          // 円の整数
  status: TxStatus;        // 'pending' | 'executed' | 'cancelled'
  source?: Valence;        // 'like' | 'anger'
  reason?: string;
  createdAt: string;       // ISO8601 UTC
  executedAt?: string;     // ISO8601 UTC
}

export interface Balance {
  accountId: string;
  amount: number;
  currency: 'JPY';
  fetchedAt: string;       // ISO8601 UTC
}
```

---

## 2. エンドポイント

### 2.1 POST `/moods`
- **概要**: 感情入力（LIKE/ANGER + level 1..5）→ ルール適用 → `Transaction` を作成。  
  - LIKE = **+100 × level** → `type: 'deposit'`、原則 `executed`  
  - ANGER = **-100 × level** → `type: 'withdraw'`、**絶対額が閾値以上なら `pending`**、未満は `executed`
- **Request Body**
```json
{ "valence": "like", "level": 3, "note": "optional" }
```
- **Response**: `204 No Content`
- **Errors**: `400`（バリデーションエラー）

---

### 2.2 GET `/transactions?limit=10`
- **概要**: 直近の取引一覧（降順）。`limit` 省略時は10。
- **Response** `200 OK`
```json
[
  {
    "id":"1234567890",
    "type":"deposit",
    "amount":300,
    "status":"executed",
    "source":"like",
    "createdAt":"2025-09-24T00:00:00Z",
    "executedAt":"2025-09-24T00:00:00Z"
  }
]
```
- **Errors**: `500`

---

### 2.3 POST `/transactions/:id/execute`
- **概要**: `pending → executed` に更新（条件付き）。
- **Request Body**: なし
- **Response**: `204 No Content`
- **Errors**: `404`（存在しないID）、`409`（`pending` 以外だった）

### 2.4 POST `/transactions/:id/cancel`
- **概要**: `pending → cancelled` に更新（条件付き）。
- **Request Body**: なし
- **Response**: `204 No Content`
- **Errors**: `404`、`409`

---

### 2.5 GET `/sunabar/balance` **または** `/sunabar/statement`
- **概要**: sunabar サンドボックスの **残高 or 明細のどちらか一方**を取得。実行モードは `.env` の `SUNABAR_MODE` で決定。  
  - 失敗時は **MOCK** レスポンスで返す（ログにWARN）
- **Response** `200 OK`（残高の例）
```json
{ "accountId": "ganb-xxxxx", "amount": 123456, "currency": "JPY", "fetchedAt": "2025-09-24T00:00:00Z" }
```
- **Errors**: `500`（外部API失敗時でもMOCK成功なら`200`）

---

### 2.6 GET `/insights/weekly`
- **概要**: 直近7日間の**実行済み**（`executed`）の「合計額」**または**「件数」を日別配列で返す（実装選択）。
- **Response** `200 OK`（例：件数）
```json
{ "series": [{"date":"2025-09-18","count":3}, {"date":"2025-09-19","count":2}] }
```

---

## 3. バリデーション & エラー
- `valence` ∈ `['like','anger']`、`level` ∈ `[1..5]`
- `execute/cancel` は現在ステータスが **`pending`** のときのみ成功。違反は **`409 Conflict`**
- 共通エラー例：
```json
{ "error": { "code":"BadRequest", "message":"level must be 1..5" } }
```

---

## 4. 並び順・時刻・金額規約
- `/transactions` は `createdAt desc`
- 時刻は **UTCのISO8601文字列**
- 金額は **整数（円）**。`deposit` は加算、`withdraw` は減算でローカル残高計算。

---

## 5. 変更手続き（運用）
- 仕様変更は **必ず本契約書をPRで更新→合意→実装**  
- 命名・綴り（`cancelled` など）はここに記された表記を厳守すること

