import axios from "axios";
import { z } from "zod";

// 環境変数　ここでsunabarAPIをよびだす処理
const BASE = process.env.SUNABAR_API_BASE!;
const KEY = process.env.SUNABAR_API_KEY ?? "";
const TIMEOUT = Number(process.env.SUNABAR_TIMEOUT_MS ?? "5000");
const BALANCE_PATH = process.env.SUNABAR_BALANCE_PATH ?? "/accounts/balances";

// ====== ✅ スキーマを実レスポンスに合わせて修正 ======
const BalanceItemSchema = z.object({
  accountId: z.string(),
  balance: z.union([z.string(), z.number()]),
  currencyCode: z.string().default("JPY").optional(),
  currencyName: z.string().optional(),
});

const BalanceRespSchema = z.object({
  balances: z.array(BalanceItemSchema).min(1), // 少なくとも1件ある
  spAccountBalances: z.array(z.any()).optional(), // 使わないので緩めに
});

// 共通 GET ここでsunabarAPIをよびだす処理axios
async function httpGet(path: string) {
  try {
    const res = await axios.get(`${BASE}${path}`, {
      headers: {
        "x-access-token": KEY,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      timeout: TIMEOUT,
      validateStatus: () => true, // 自前で判定
    });
    if (res.status >= 400) {
      throw new Error(`Sunabar HTTP ${res.status}: ${JSON.stringify(res.data)}`);
    }
    return res.data;
  } catch (e: any) {
    throw new Error(`Sunabar API Error: ${e?.message ?? "Unknown"}`);
  }
}

// ====== ✅ balances[0] から取り出す ======
export async function fetchBalance() {
  const json = await httpGet(BALANCE_PATH);
  const parsed = BalanceRespSchema.parse(json);
  const item = parsed.balances[0];

  const balance = typeof item.balance === "string" ? Number(item.balance) : item.balance;
  const currency = item.currencyCode ?? "JPY";

  return {
    accountId: item.accountId,
    currency,
    balance,
  };
}
