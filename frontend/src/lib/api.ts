export const API_BASE = process.env.NEXT_PUBLIC_API_URL!;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  if (!res.ok) {
    // 失敗時のメッセージ抽出（バックエンドの { error: { code, message } } 形式に対応）
    let detail = "";
    try {
      const j = await res.json();
      detail = j?.error?.message ?? res.statusText;
    } catch { /* ignore */ }
    throw new Error(`${res.status}: ${detail}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ ok: boolean }>("/health"),
  // 今後増やす: moods, transactions など
  // postMood: (body: { valence: 'like'|'anger', level: number, note?: string }) =>
  //   request("/moods", { method: "POST", body: JSON.stringify(body) }),
};
