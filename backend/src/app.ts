// backend/src/app.ts
// --- 基本 ---
import cors from "cors";
import express from "express";
import helmet from "helmet";

// --- 自作ミドルウェア & ルーター ---
import { errorMiddleware } from "./middlewares/error.middleware";
import insightsRouter from "./routes/insights.route";
import moodsRouter from "./routes/moods.route";
import sunabarRouter from "./routes/sunabar.route";
import transactionsRouter from "./routes/transactions.route";

const app = express();

// セキュリティ/共通ミドルウェア
app.use(helmet());
app.use(cors());

// ★ここがポイント：JSON/URLエンコードのボディをパース
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ヘルスチェック
app.get("/api/v1/health", (_req, res) => res.json({ ok: true }));

// API ルーティング
app.use("/api/v1/moods", moodsRouter);
app.use("/api/v1/transactions", transactionsRouter);
app.use("/api/v1/sunabar", sunabarRouter);
app.use("/api/v1/insights", insightsRouter);

// エラーハンドラ（最後）
app.use(errorMiddleware);

export default app;
