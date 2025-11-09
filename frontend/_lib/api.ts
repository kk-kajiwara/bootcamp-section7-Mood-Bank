// frontend/_lib/api.ts
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000/api/v1";

export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || "API Error");
  }
  return res.json();
}


// 感情送信
export async function postMood(valence: "like" | "anger", level: number) {
    return apiFetch<void>("/moods", {
      method: "POST",
      body: JSON.stringify({ valence, level }),
    });
  }
  
  // 最新10件取得
  export async function getTransactions() {
    return apiFetch<any[]>("/transactions?limit=10");
  }
  