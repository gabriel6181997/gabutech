[![Gabutech](./public/img/readme.jpg)](https://gabutech.vercel.app)

## 紹介

こちらは、ガブリエルが AI とソフトウェア開発について発信するテックブログ「[Gabutech](https://gabutech.vercel.app)」のソースコードです。ブログ記事のほかに、制作したプロダクトも紹介しています。記事などのコンテンツは microCMS で管理しています。

## 使用技術

- [React](https://ja.react.dev/)
- [Next.js](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [microCMS](https://microcms.io/)
- [Vitest](https://vitest.dev/) / [Testing Library](https://testing-library.com/)（単体・コンポーネントテスト）
- [Playwright](https://playwright.dev/)（E2E テスト）

## 開発手順

Node.js 26 と Yarn（v1）を使用しています。

### 1. 環境変数を設定する

`.env.example` を `.env.local` にコピーし、microCMS の接続情報を入れます。

```bash
cp .env.example .env.local
```

| 変数名                    | 内容                        |
| ------------------------- | --------------------------- |
| `MICROCMS_SERVICE_DOMAIN` | microCMS のサービスドメイン |
| `MICROCMS_API_KEY`        | microCMS の API キー        |

API キーをブラウザに渡さないため、変数名に `NEXT_PUBLIC_` を付けないでください。Vercel では、Project Settings → Environment Variables に同じ名前で登録します。

### 2. 起動する

```bash
yarn install
yarn dev                  # 開発用（http://localhost:3000）
yarn build && yarn start  # 本番確認用
```

### 3. テストとコードチェック

```bash
yarn test      # 単体・コンポーネントテスト（変更を監視して再実行）
yarn test:run  # 単体・コンポーネントテスト（1回だけ実行）
yarn test:e2e  # E2E テスト（ビルドと起動も自動で行う）
yarn lint      # ESLint
yarn fix       # ESLint と Prettier による自動修正
```

E2E テストを初めて実行するときは、先にブラウザを入れてください。E2E テストは microCMS の実際のデータを読むので、環境変数の設定も必要です。

```bash
npx playwright install chromium
```
