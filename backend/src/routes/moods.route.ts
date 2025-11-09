import { Router } from "express";
import { createFromMood } from "../services/tx.service";
import { MoodPostSchema } from "../validators/moods.schema";

const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const parsed = MoodPostSchema.parse(req.body);
    await createFromMood(parsed.valence, parsed.level, parsed.note);
    res.status(204).end();
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return res.status(400).json({
        error: { code: "BadRequest", message: err.errors?.[0]?.message ?? "validation error" },
      });
    }    
    next(err);
  }  
});

export default router;
