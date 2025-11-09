import { Router } from "express";
import { prisma } from "../db/prisma";

const router = Router();

function toDateKey(d: Date) {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

router.get("/weekly", async (_req, res, next) => {
  try {
    const today = new Date();
    const start = new Date(today);
    start.setUTCDate(today.getUTCDate() - 6);

    const rows = await prisma.transaction.findMany({
      where: { status: "EXECUTED", createdAt: { gte: start } },
      orderBy: { createdAt: "asc" },
    });

    const map = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      map.set(toDateKey(d), 0);
    }
    for (const r of rows) {
      const key = toDateKey(r.createdAt);
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    const series = Array.from(map.entries()).map(([date, count]) => ({ date, count }));
    reson({ series });
  } catch (e) {
    next(e);
  }
});

export default router;
