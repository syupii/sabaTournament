# sabaTournament

VALORANT 大会の運営を補助する Web アプリ。Google スプレッドシート (GAS) をデータベースとして利用し、参加者一覧の取得・MMP（実力評価ポイント）算出・チーム自動分け・ドラッグ&ドロップ調整・Discord 用テキスト出力・スプレッドシートへの書き戻しを行う。

## 技術スタック

- Next.js 14 (App Router) / TypeScript
- Tailwind CSS
- SWR（データ取得）
- @dnd-kit/core（ドラッグ&ドロップ）
- Google Apps Script（バックエンド & DB）

## セットアップ

```bash
npm install
cp .env.local.example .env.local
# .env.local の NEXT_PUBLIC_GAS_URL を、デプロイ済み GAS Web App の /exec URL に書き換える
npm run dev
```

ブラウザで http://localhost:3000 を開く。

## GAS のデプロイ

1. 対象スプレッドシートを開き、`拡張機能 > Apps Script` から新規プロジェクトを作成。
2. `gas/Code.gs` の内容をコピー＆ペースト。
3. `デプロイ > 新しいデプロイ` → 種類「ウェブアプリ」、アクセス権「全員」で発行。
4. 表示された `/exec` URL を `.env.local` の `NEXT_PUBLIC_GAS_URL` に設定。

> 重要: スプレッドシートに複数シートがある場合でも、`spreadsheet.getSheets()[0]` により**1 枚目のシート**を必ず参照する実装になっている。

### シート列構成（1 行目はヘッダー）

| 列 | 内容 | 例 |
|----|------|----|
| A  | 名前 (name) | `さば` |
| B  | Discord ID (任意) | `123456789012345678` |
| C  | 最高ランク (highestRank) | `ダイヤ 2` |
| D  | 現在ランク (currentRank) | `プラチナ 3` |
| E  | チーム番号 (teamId, 出力先) | `1` |
| F  | メモ (任意) | `IGL 希望` |

## MMP（評価ポイント）算出ロジック

ランク文字列を 1〜25 の基礎ポイントに変換し、最終的な MMP を以下で算出する:

- 通常: `MMP = round((最高 + 現在) / 2)`
- 現在ランクが未入力／無効: `MMP = 最高ランクポイント`
- 最高ランクが未入力／無効: `MMP = 現在ランクポイント`
- 現在 > 最高（入力ミス想定）: `MMP = 現在ランクポイント`

詳細は `src/lib/mmp.ts` を参照。

## チーム分けアルゴリズム

`src/lib/teamBalancer.ts` にて、MMP の高い順に「現在の合計 MMP が最も低いチーム」へ割り振る貪欲法を実装。各チームの人数差は最大 1 になる。

## 主要スクリプト

- `npm run dev` — 開発サーバ起動
- `npm run build` — 本番ビルド
- `npm run typecheck` — 型チェックのみ
- `npm run lint` — Lint 実行

## 機能

- 参加者データの取得（GET）
- MMP 自動計算
- チーム自動シミュレーション（チーム数指定可）
- ドラッグ&ドロップでの手動調整（合計 MMP がリアルタイム更新）
- Discord 用テキストの整形＆クリップボードコピー
- 調整完了後、1 枚目シートの該当行へチーム番号を書き戻し（POST）
