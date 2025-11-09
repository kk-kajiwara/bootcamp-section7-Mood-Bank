import { Router } from "express";
import { fetchBalance } from "../services/sunabar.service";

const router = Router();

/**
 * GET /api/sunabar/balance
 * Sunabar API から残高を取得して返す
 */
router.get("/balance", async (_req, res, next) => {
  try {
    const balance = await fetchBalance();// ← ここでサービス呼び出し
    res.json(balance);
  } catch (err) {
    next(err);
  }
});

export default router; // ★ default export がポイント
