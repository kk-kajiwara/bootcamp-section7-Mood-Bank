import { z } from "zod";

export const MoodPostSchema = z.object({
  valence: z.enum(["like", "anger"]),
  level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  note: z.string().max(500).optional(),
});
export type MoodPost = z.infer<typeof MoodPostSchema>;
