# Mood Bank (MVP)

感情（LIKE / ANGER）を入力すると、自動的に「入金 / 出金」に変換され、残高や取引一覧・週次グラフが表示されるミニFintechアプリ。  
GMOあおぞらネット銀行様の **sunabar API** と連携して残高 or 明細を取得（失敗時はモックでフォールバック）。  

---

## 🎯 目的
- チームでの **初めてのフルスタック開発演習** として、短期間（2日）で動くMVPを完成させる。
- **感情 × 金融** をテーマにしたユニークなデモアプリを作成する。
- DB / API / フロントの **契約を意識した開発フロー** を体験する。
- 外部API連携（sunabar）を通じて、**実務に近い構成**を学ぶ。

---

## 🛠 技術スタック
- フロントエンド: **Next.js (App Router, TypeScript, TailwindCSS)**
- バックエンド: **Express + Prisma**
- DB: **PostgreSQL**（Supabase / Neon）
- 外部API: **GMOあおぞらネット銀行様 sunabar API**（取得=REAL, 振替=MOCK）
- CI: GitHub Actions（Lint + Test）
- その他: Docker Compose（API/DBローカル環境統一）

---

## 📝 MVP機能（優先順位つき + 役割分担）

### ★★★ 必須（Day1で完成させる）
1. **感情入力フォーム → DB保存**
   - **A(API/DB)**: `POST /moods` 実装（ルール判定, Prisma保存）
   - **B(Front/UI)**: 入力フォーム（LIKE/ANGER + level）→ API送信
2. **ダッシュボード骨格**
   - **A**: `GET /transactions?limit=10` スタブ実装
   - **B**: 残高カード（ローカル計算）、最新10件テーブル、PENDING表示

### ★★ 重要（Day2で完成させる）
3. **PENDING実行 / 取消**
   - **A**: `POST /transactions/:id/execute` / `:id/cancel` 実装
   - **B**: テーブルにボタン配置（クリックでAPI呼び出し, 状態更新）
4. **週次ミニグラフ**
   - **A**: `GET /insights/weekly` 実装
   - **B**: Rechartsで週次の合計 or 件数をグラフ描画

### ★ 余裕があれば（Day2後半以降）
5. **sunabar連携（REAL + フォールバック）**
   - **A**: `.env`で balance / statement を切替、API失敗時はMOCK
   - **B**: 残高カードに「更新」ボタン追加、失敗時はモック表示

---

## 📂 ディレクトリ構成
```
frontend/        # Next.js (App Router, Tailwind)
  app/dashboard/page.tsx
  _components/BalanceCard.tsx
  _components/MoodPanel.tsx
  _components/TxTable.tsx
  _components/MiniChart.tsx
  _lib/api.ts
  _providers/QueryClientProvider.tsx
  .env.example

server/          # Express + Prisma
  src/app.ts
  src/routes/
  src/services/
  src/mappers/
  src/validators/
  src/utils/
  prisma/schema.prisma
  .env.example

docker-compose.yml
README.md
```

---

## 🚀 セットアップ手順

### 1. リポジトリをクローン
```bash
git clone https://github.com/yourname/mood-bank.git
cd mood-bank
```

### 2. 環境変数を設定
`.env.example` をコピーして `.env` を作成し、DB URLやsunabarキーを設定。

### 3. Docker起動（API+DB）
```bash
docker compose up -d
```

### 4. DBマイグレーション
```bash
cd server
npx prisma migrate dev
npx prisma db seed
```

### 5. サーバー起動
```bash
cd server
npm install
npm run dev
```

### 6. フロントエンド起動
```bash
cd frontend
npm install
npm run dev
```

- フロント: <http://localhost:3000/dashboard>  
- API: <http://localhost:3001/api/v1/health>  

---

## 📜 API契約
👉 詳細は [API_contract_MVP.md](./API_contract_MVP.md) を参照。  
（フロント・バックの唯一の真実）

---

## 👥 チーム開発ルール
- **Issue駆動開発**: 仕様変更はまず Issue / API契約.md を修正
- **ブランチ命名**: `feature/*`, `fix/*`, `docs/*`
- **コミットメッセージ**: Conventional Commits (`feat: ...`, `fix: ...`)
- **PRテンプレート必須**: 背景・変更内容・影響範囲・テスト内容を記載

---

## ✅ ゴール
- 2日で **感情入力 → 取引保存 → ダッシュボード表示 → sunabar連携** が動作するMVPを完成させる。
- 「チームで一つのリポジトリを運用し、役割を分担して開発する」経験を積む。
