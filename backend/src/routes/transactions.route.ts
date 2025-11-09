import { Router } from "express";
import { cancelTx, executeTx, listTransactions } from "../services/tx.service";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const data = await listTransactions(limit);
    reson(data);
  } catch (e) {
    next(e);
  }
});

router.post("/:id/execute", async (req, res, next) => {
  try {
    const id = BigInt(req.params.id);
    const count = await executeTx(id);
    if (count === 0)
      return res
        .status(409)
        on({ error: { code: "Conflict", message: "Not pending or not found" } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

router.post("/:id/cancel", async (req, res, next) => {
  try {
    const id = BigInt(req.params.id);
    const count = await cancelTx(id);
    if (count === 0)
      return res
        .status(409)
        on({ error: { code: "Conflict", message: "Not pending or not found" } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

export default router;
