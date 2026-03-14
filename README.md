<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Google_Calendar_API-4285F4?style=for-the-badge&logo=googlecalendar&logoColor=white" alt="Google Calendar API" />
</p>

<h1 align="center">💰 給与カリキュレーター</h1>

<p align="center">
  <strong>Googleカレンダーの予定から、バイト・インターンの給与を自動計算するWebアプリ</strong>
</p>

<p align="center">
  キーワードで勤務予定を抽出 → 時給×勤務時間 で月ごとの給与を瞬時に算出
</p>

---

## ✨ Features

| 機能 | 説明 |
|---|---|
| 🔗 **Google カレンダー連携** | OAuth 2.0 でカレンダーに安全に接続。予定データはサーバーに保存しません |
| 🏷️ **キーワード抽出** | 予定タイトルに含まれるキーワード（例:「A社」「インターン」）で勤務を自動判別 |
| 💴 **勤務先別の時給設定** | キーワードごとに異なる時給を設定可能 |
| 📅 **月別表示** | ← → ボタンで月を自由に切り替え。過去月の振り返りもワンタップ |
| ☕ **休憩時間の一括控除** | 1勤務あたりの休憩時間（分）を設定し、自動で差し引き |
| 🔒 **プライバシー重視** | 設定値はブラウザの LocalStorage に保存。カレンダーデータはサーバーに一切保存しません |

---

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshot_dashboard.png" width="400" alt="ダッシュボード" />
  <img src="docs/screenshot_salary.png" width="400" alt="給与計算結果" />
</p>

<p align="center">
  <img src="docs/screenshot_settings.png" width="400" alt="設定画面" />
</p>

---

## 🔗 Google カレンダー連携のしくみ

本アプリの核心機能は **Google Calendar API** との連携です。

```
[ユーザー] → /api/auth → [Google OAuth 同意画面]
                                    ↓
[ダッシュボード] ← Cookie(token) ← /api/auth/callback
       ↓
 /api/calendar/events → Google Calendar API
       ↓
 キーワードマッチ → 給与計算 → 結果表示
```

### ポイント

- **OAuth 2.0 (Authorization Code Flow)** を採用し、アクセストークンは **HttpOnly Cookie** で管理
- `calendar.readonly` スコープのみ要求 — 予定の読み取りだけで書き込みは行いません
- トークンはサーバーサイドの Cookie に格納し、クライアントの JavaScript からはアクセス不可
- 予定データはレスポンス後に破棄。**サーバー/DB への保存は一切なし**

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 |
| **API** | Google Calendar API v3 via [`googleapis`](https://www.npmjs.com/package/googleapis) |
| **認証** | OAuth 2.0 (自前実装 / HttpOnly Cookie) |
| **状態管理** | React useState + LocalStorage |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── route.ts          # OAuth 認可開始
│   │   │   ├── callback/
│   │   │   │   └── route.ts      # トークン交換 → Cookie 保存
│   │   │   └── status/
│   │   │       └── route.ts      # 認証状態チェック
│   │   └── calendar/
│   │       └── events/
│   │           └── route.ts      # カレンダー予定取得
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # タブ切り替え (Dashboard / Settings)
├── components/
│   ├── BreakTimeInput.tsx         # 休憩時間入力
│   ├── Dashboard.tsx              # 月選択 + 給与表示 + 勤務明細
│   ├── KeywordForm.tsx            # キーワード・時給登録フォーム
│   └── SettingsPanel.tsx          # 設定パネル統合
└── lib/
    ├── calculator.ts              # 給与計算ロジック
    ├── google.ts                  # OAuth2 クライアント生成
    └── storage.ts                 # LocalStorage 読み書き
```

---

## 🚀 Getting Started

### 1. クローン & インストール

```bash
git clone https://github.com/<your-username>/calendar_salary.git
cd calendar_salary
npm install
```

### 2. Google Cloud Console のセットアップ

1. [Google Cloud Console](https://console.cloud.google.com/) でプロジェクトを作成
2. **API とサービス** → **ライブラリ** → **Google Calendar API** を有効化
3. **API とサービス** → **認証情報** → **OAuth 2.0 クライアント ID** を作成
   - アプリケーションの種類: **ウェブ アプリケーション**
   - 承認済みリダイレクト URI: `http://localhost:3000/api/auth/callback`
4. クライアント ID とシークレットをコピー

### 3. 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` を編集:

```env
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
NEXTAUTH_URL=http://localhost:3000
```

### 4. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開く 🎉

---

## 📝 使い方

1. **設定タブ**を開き、キーワード（例: `A社`）と時給（例: `1200`）を登録
2. 必要に応じて休憩時間（分）を設定
3. 「設定を保存」をクリック
4. **ダッシュボードタブ**に切り替え、「Googleアカウントで連携」をクリック
5. Google アカウントで認証すると、今月の給与が自動計算されます
6. ← → ボタンで過去・未来の月に切り替え可能

---

## ⚠️ 注意事項

- `.env.local` には機密情報が含まれるため、**絶対にコミットしないでください**（`.gitignore` で除外済み）
- Google Cloud Console の OAuth 同意画面をテストモードのまま使う場合、自分の Google アカウントを「テストユーザー」に追加する必要があります
- 本番環境にデプロイする場合は、リダイレクト URI をデプロイ先の URL に変更してください

---

## 📄 License

MIT

---

<p align="center">
  Built with ☕ and Next.js
</p>
