import express from "express";
import cors from "cors";
import { z } from "zod";

// ====== 設定 ======
const PORT = 3001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:3000";
// LIKE=+100*level, ANGER=-100*level。絶対額がこの閾値以上なら pending。
const RULE_PENDING_THRESHOLD = 400;

// ====== 型 ======
type Valence = "like" | "anger";
type TxType = "deposit" | "withdraw";
type TxStatus = "pending" | "executed" | "cancelled";

interface Tx {
  id: string;          // APIはstring（DBならBigIntを文字列化）
  type: TxType;
  amount: number;      // 円（整数）
  status: TxStatus;
  source: Valence;
  reason?: string;
  createdAt: string;   // ISO8601 UTC
  executedAt?: string; // ISO8601 UTC
}

interface Balance {
  accountId: string;
  amount: number;
  currency: "JPY";
  fetchedAt: string;
}

// ====== ストア（メモリ） ======
let seq = 1;
const txs: Tx[] = [];

// ====== アプリ起動 ======
const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// ヘルスチェック
app.get("/health", (_, res) => res.status(200).json({ ok: true }));

// ====== 1) POST /api/v1/moods ======
const moodSchema = z.object({
  valence: z.enum(["like", "anger"]),
  level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
});
app.post("/api/v1/moods", (req, res) => {
  const parse = moodSchema.safeParse(req.body);
  if (!parse.success) {
    return res.status(400).json({ error: { code: "BadRequest", message: "level must be 1..5 / valence must be like|anger" }});
  }
  const { valence, level } = parse.data;
  const amount = 100 * level; // 絶対額
  const isAnger = valence === "anger";
  const type: TxType = isAnger ? "withdraw" : "deposit";
  const shouldPending = amount >= RULE_PENDING_THRESHOLD && isAnger;

  const tx: Tx = {
    id: String(seq++),
    type,
    amount,
    status: shouldPending ? "pending" : "executed",
    source: valence,
    createdAt: new Date().toISOString(),
    executedAt: shouldPending ? undefined : new Date().toISOString(),
  };
  txs.unshift(tx); // 新しいものを先頭に

  return res.status(204).end();
});

// ====== 2) GET /api/v1/transactions?limit=10 ======
app.get("/api/v1/transactions", (req, res) => {
  const limit = Math.max(1, Math.min(100, Number(req.query.limit ?? 10)));
  return res.status(200).json(txs.slice(0, limit));
});

// ====== 3) POST /api/v1/transactions/:id/execute ======
app.post("/api/v1/transactions/:id/execute", (req, res) => {
  const id = String(req.params.id);
  const tx = txs.find(t => t.id === id);
  if (!tx) return res.status(404).json({ error: { code: "NotFound", message: "id not found" }});
  if (tx.status !== "pending") return res.status(409).json({ error: { code: "Conflict", message: "status must be pending" }});
  tx.status = "executed";
  tx.executedAt = new Date().toISOString();
  return res.status(204).end();
});

// ====== 4) POST /api/v1/transactions/:id/cancel ======
app.post("/api/v1/transactions/:id/cancel", (req, res) => {
  const id = String(req.params.id);
  const tx = txs.find(t => t.id === id);
  if (!tx) return res.status(404).json({ error: { code: "NotFound", message: "id not found" }});
  if (tx.status !== "pending") return res.status(409).json({ error: { code: "Conflict", message: "status must be pending" }});
  tx.status = "cancelled";
  return res.status(204).end();
});

// ====== 5) GET /api/v1/sunabar/balance  （今はモック） ======
app.get("/api/v1/sunabar/balance", async (_req, res) => {
  // 本番は sunabar へ fetch。失敗時はモックでフォールバック。
  // 今は学習MVPなので常にモックを返す。
  const balance: Balance = {
    accountId: "ganb-xxxxx",
    amount: 123456,
    currency: "JPY",
    fetchedAt: new Date().toISOString(),
  };
  return res.status(200).json(balance);
});

// ====== 6) GET /api/v1/insights/weekly  （直近7日分の executed 件数） ======
app.get("/api/v1/insights/weekly", (_req, res) => {
  const now = new Date();
  const series = [...Array(7)].map((_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    d.setUTCDate(d.getUTCDate() - (6 - i)); // 古い日→新しい日
    const yyyy = d.toISOString().slice(0, 10);
    const count = txs.filter(t => t.status === "executed" && t.createdAt.slice(0,10) === yyyy).length;
    return { date: yyyy, count };
  });
  return res.status(200).json({ series });
});

// ====== 起動 ======
app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
