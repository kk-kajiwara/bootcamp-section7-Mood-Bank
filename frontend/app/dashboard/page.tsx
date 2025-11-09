"use client";
import { useState, useEffect } from "react"; 
import { postMood, getTransactions } from "../../_lib/api";


export default function DashboardPage() {
  const [valence, setValence] = useState<"like" | "anger">("like");
  const [level, setLevel] = useState<number>(1);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [health, setHealth] = useState<string>("loading...");

  useEffect(() => {
    fetch("http://localhost:4000/api/v1/health")
      .then((res) => res.json())
      .then((data) => setHealth(data.ok ? "OK" : "NG"))
      .catch((err) => setHealth("ERR: " + err.message));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setSending(true);
    try {
      await postMood(valence, level);
      setMsg("送信しました（DBに記録されました）");
    } catch (err: any) {
      setMsg(`送信失敗: ${err?.message ?? "unknown error"}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <p className="mb-4 text-sm">
      Backend health: <span className="font-mono">{health}</span>
      </p>
      {/* 残高カード（ダミー：後で実データに差し替え） */}
      <section className="mb-6">
        <div className="p-4 bg-white shadow rounded-lg">
          <h2 className="text-lg font-semibold">残高</h2>
          <p className="text-2xl mt-2">¥0</p>
          <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
            sunabar残高を更新
          </button>
        </div>
      </section>

      {/* 感情入力フォーム（← ここがAPI接続済み） */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold">感情入力</h2>
        <form onSubmit={handleSubmit} className="flex gap-4 mt-2 items-center">
          <select
            className="border p-2 rounded"
            value={valence}
            onChange={(e) => setValence(e.target.value as "like" | "anger")}
          >
            <option value="like">LIKE</option>
            <option value="anger">ANGER</option>
          </select>

          <select
            className="border p-2 rounded"
            value={level}
            onChange={(e) => setLevel(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                レベル {n}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={sending}
            className="px-4 py-2 bg-emerald-600 text-white rounded disabled:opacity-60"
          >
            {sending ? "送信中…" : "送信"}
          </button>

          {msg && <span className="text-sm text-slate-600">{msg}</span>}
        </form>
      </section>

      {/* 最新10件テーブル（ダミー：後でAPIに差し替え） */}
      <section>
        <h2 className="text-lg font-semibold mb-2">最新10件</h2>
        <table className="w-full border text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Type</th>
              <th className="p-2 border">Amount</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2 border">deposit</td>
              <td className="p-2 border">100</td>
              <td className="p-2 border">executed</td>
              <td className="p-2 border">2025-09-24</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  );
}
