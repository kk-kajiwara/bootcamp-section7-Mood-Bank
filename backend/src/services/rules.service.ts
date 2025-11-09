const LIKE_UNIT = Number(process.env.RULE_LIKE_UNIT ?? 100);
const ANGER_UNIT = Number(process.env.RULE_ANGER_UNIT ?? 100);
const THRESHOLD = Number(process.env.RULE_PENDING_THRESHOLD ?? 300);

export function computeAmount(valence: "like" | "anger", level: 1 | 2 | 3 | 4 | 5): number {
  return valence === "like" ? LIKE_UNIT * level : ANGER_UNIT * level * -1;
}
export function decideStatus(valence: "like" | "anger", amount: number): "PENDING" | "EXECUTED" {
  if (valence === "anger" && Math.abs(amount) >= THRESHOLD) return "PENDING";
  return "EXECUTED";
}
