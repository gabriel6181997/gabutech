# AGENTS.md - Gabutech プロジェクトガイド

このドキュメントは、AI エージェントがこのプロジェクトを理解し、修正・アップデートを行うための情報をまとめたものです。人間向けのセットアップ手順は [README.md](./README.md) にあります。

## プロジェクト概要

**Gabutech** は、ガブリエルが AI とソフトウェア開発について発信するテックブログです。制作したプロダクトも紹介しています。

- **URL**: https://gabutech.vercel.app
- **ホスティング**: Vercel（サーバーのタイムゾーンは UTC）
- **コンテンツ管理**: microCMS

## 技術スタック

正確なバージョンは `package.json` と `yarn.lock` を見てください。

### コア技術

| パッケージ   | バージョン | 備考                                   |
| ------------ | ---------- | -------------------------------------- |
| Node.js      | 26.x       | `engines` で指定                       |
| Next.js      | 16.x       | App Router と Pages Router を併用      |
| React        | 19.x       |                                        |
| TypeScript   | 6.x        | `strict`、`module` は `preserve`       |
| Tailwind CSS | 4.x        | 設定は `src/styles/globals.css` に書く |

### 開発ツール

| パッケージ           | バージョン | 備考                                             |
| -------------------- | ---------- | ------------------------------------------------ |
| Yarn                 | 1.x        | npm や pnpm は使わない                           |
| ESLint               | 9.x        | `eslint.config.mjs`                              |
| Prettier             | 3.x        | `printWidth: 120`                                |
| Vitest               | 5.x        | 単体・コンポーネントテスト                       |
| Testing Library      | 16.x       | `@testing-library/react`                         |
| Playwright           | 1.x        | E2E テスト（Chromium のみ）                      |
| husky と lint-staged | -          | コミット時に ESLint と Prettier を自動で実行する |

### 依存ライブラリ

| パッケージ        | 用途                                               |
| ----------------- | -------------------------------------------------- |
| `microcms-js-sdk` | microCMS からのデータ取得                          |
| `cheerio`         | 記事の HTML へのクラス付けと、目次の作成           |
| `highlight.js`    | コードブロックのシンタックスハイライト             |
| `classcat`        | 条件付きクラス名の結合                             |
| `next-seo`        | Pages Router 側の `<head>`（`src/pages/_app.tsx`） |
| `react-icons`     | アイコン                                           |
| `react-loading`   | 読み込み中の表示                                   |

## ディレクトリ構造

```
gabutech/
├── public/img/          # 画像
├── src/
│   ├── app/             # App Router（about・privacy・disclaimer・404）
│   ├── pages/           # Pages Router（上記以外のページ）
│   │   └── api/         # API Routes（ブラウザから呼ぶ、microCMS への窓口）
│   ├── components/
│   │   ├── blogandproduct/ # ブログと作品で共通の部品
│   │   ├── icons/svg/   # SVG アイコン
│   │   ├── layouts/     # ヘッダー・フッター・サイドバーなど
│   │   └── shared/      # 汎用の部品
│   ├── libs/            # データ取得・HTML の加工・日付の処理・カスタムフック
│   ├── styles/          # globals.css（Tailwind CSS の設定を含む）
│   ├── types/           # microCMS のレスポンスなどの型
│   └── utils/           # 定数と URL の組み立て
├── tests/               # Vitest のテスト（src と同じフォルダー構成）
│   ├── helpers/         # テスト用のデータとモック
│   └── setup/           # コンポーネントテストの共通設定
├── e2e/                 # Playwright のテスト
├── eslint.config.mjs
├── playwright.config.ts
└── vitest.config.mts
```

## ページ構成

特に書いていないページは、60秒ごとの ISR（`revalidate: 60`）です。

| パス              | ファイル                       | 説明                                                                                                         |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `/`               | `src/pages/index.tsx`          | トップページ（ブログと作品の最新3件ずつ）                                                                    |
| `/about`          | `src/app/about/page.tsx`       | 自己紹介                                                                                                     |
| `/blog`           | `src/pages/blog/index.tsx`     | ブログの一覧（1ページ目）                                                                                    |
| `/blog/page/[id]` | `src/pages/blog/page/[id].tsx` | ブログの一覧（ページ番号つき、1ページ9件）                                                                   |
| `/blog/[id]`      | `src/pages/blog/[id].tsx`      | ブログの記事                                                                                                 |
| `/product` 以下   | `src/pages/product/`           | 作品。構成は `/blog` と同じ。旧 URL の `/work` 以下は `/product` 以下へ転送する                              |
| `/tag`            | `src/pages/tag/index.tsx`      | タグの一覧                                                                                                   |
| `/tag/[tagName]`  | `src/pages/tag/[tagName].tsx`  | タグごとの記事の一覧                                                                                         |
| `/archive`        | `src/pages/archive.tsx`        | 月別の記事の一覧。ブラウザでデータを取得する                                                                 |
| `/search`         | `src/pages/search/index.tsx`   | 検索ページ（見出しとサイドバーの検索ボックスのみ）                                                           |
| `/search/results` | `src/pages/search/results.tsx` | 検索結果。ブラウザでデータを取得する                                                                         |
| `/privacy`        | `src/app/privacy/page.tsx`     | プライバシーポリシー                                                                                         |
| `/disclaimer`     | `src/app/disclaimer/page.tsx`  | 免責事項                                                                                                     |
| `/sitemap.xml`    | `src/app/sitemap.ts`           | 検索エンジン向けのサイトマップ。記事は microCMS から自動で載る。固定ページを増やしたら `STATIC_PATHS` に足す |
| `/robots.txt`     | `src/app/robots.ts`            | クロールの許可と、サイトマップの場所                                                                         |
| 404               | `src/app/not-found.tsx`        | Pages Router 側の 404 でもこのページが表示される                                                             |

## 主なコンポーネント

| コンポーネント                                    | 場所                              | 責務                                                                   |
| ------------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| `Layout`                                          | `src/components/layouts/`         | ヘッダー・サイドバー・フッターを含む共通レイアウト                     |
| `Title`                                           | `src/components/layouts/`         | 見出し。`bigTitle` を付けると `h1`、付けないと `h2` になる             |
| `SearchBox` `ProfileCard` `TagCard` `ArchiveCard` | `src/components/layouts/sidebar/` | サイドバーの部品。クライアントコンポーネント（`"use client"`）         |
| `PostList`                                        | `src/components/blogandproduct/`  | ブログと作品の一覧ページの中身。10件以上のときだけページ送りを出す     |
| `PostDetail`                                      | `src/components/blogandproduct/`  | ブログと作品の記事ページの中身。目次がないときは目次の見出しも出さない |
| `Card`                                            | `src/components/blogandproduct/`  | 記事のカード                                                           |

## データフロー

ブログ（`blogs`）と作品（`product`）は同じ形のデータで、一覧と記事のページの処理を共通にしています。

### サーバーで取得する場合

```
ページ → src/libs/postPages.ts（記事の一覧と詳細のみ） → src/libs/microcms.ts → src/libs/client.ts → microCMS
```

### ブラウザで取得する場合（サイドバー・アーカイブ・検索結果）

```
コンポーネント → src/libs/apiClient.ts → /api/* → src/libs/microcms.ts → src/libs/client.ts → microCMS
```

- **ブラウザ側のコードから `src/libs/client.ts` と `src/libs/microcms.ts` を読み込まないこと。** API キーをブラウザに渡さないためです。
- `src/utils/` と `src/libs/jstMonth.ts` はブラウザ側からも使うので、microCMS のクライアントに依存させないでください。
- API Routes は `src/libs/apiHandler.ts` の `createGetHandler` で作ります。GET 以外の拒否、エラー処理、60秒のキャッシュをまとめて行います。不正なパラメータには `BadRequestError` を投げると 400 が返ります。

## 環境変数

| 変数名                    | 用途                        | 必須 |
| ------------------------- | --------------------------- | ---- |
| `MICROCMS_SERVICE_DOMAIN` | microCMS のサービスドメイン | はい |
| `MICROCMS_API_KEY`        | microCMS の API キー        | はい |

- ローカルでは `.env.local` に書きます。見本は `.env.example` です。
- `NEXT_PUBLIC_` を付けないでください。値がブラウザに公開されます。
- 未設定だと `src/libs/client.ts` が例外を投げ、ビルドも失敗します。

## 開発コマンド

```bash
yarn install    # 依存関係のインストール
yarn dev        # 開発サーバー
yarn build      # 本番ビルド（microCMS に接続する）
yarn start      # 本番サーバー

yarn test:run   # Vitest を1回だけ実行
yarn test:e2e   # Playwright（ビルドと起動も自動で行う）
yarn lint       # ESLint
yarn fix        # ESLint と Prettier による自動修正
npx tsc --noEmit  # 型チェック
```

変更したら、`yarn test:run`・`yarn lint`・`npx tsc --noEmit` を通してください。ページの表示・移動・404 に関わる変更では、`yarn test:e2e` も実行します。

## 間違えやすい点

過去に不具合になったことがあるものです。

- **日付は日本時間で扱う。** `getMonth()` や `getDate()` は実行環境のタイムゾーンで変わるので使いません。日付の表示は `fixDateFormat`、月の計算は `src/libs/jstMonth.ts` を使います。
- **タグの URL は `getTagPath`（`src/utils/tagutil.ts`）で作る。** タグ名に `/` や `#` が入ってもリンクが壊れないようにするためです。
- **`getStaticPaths` に文字列のパスを渡すときは、エンコード済みの値にする。** `{ params: { ... } }` の形で渡せば、Next.js がエンコードします。
- **URL のパラメータは検証する。** `fallback: "blocking"` なので、ビルド時に作っていない URL でもページの処理が動きます。不正な値や存在しない記事には `notFound` を返します。
- **`h1` は1ページに1つだけにする。** ヘッダーのロゴは `h1` にしません。
- **404 ページは `src/app/not-found.tsx` を直す。** `src/pages/404.tsx` を作っても使われません。
- **`tsconfig.json` の `module` は `preserve` のままにする。** ほかの値にすると、TypeScript 6 で非推奨の `esModuleInterop` を Next.js が書き戻します。

## コーディング規約

ほとんどは ESLint で確認しています。詳しくは `eslint.config.mjs` を見てください。

### TypeScript と React

- 関数はアロー関数で書き、`return` を省略しない
- `export default` を使うのは、`src/pages`・`src/app`・設定ファイルだけにする。ほかは名前付き export にする
- props は分割代入せず、`props.title` のように使う。型は `type Props` で定義する
- `enum` は使わない
- 型だけの import には `import type` を使う
- イベントハンドラーの名前は `handle`、真偽値の変数は `is`・`has`・`should` で始める
- 自分のコードは `src/` から始まる絶対パスで import する。並び順は ESLint が自動で直す
- コメントは日本語で、コードから読み取れない理由を書く

```tsx
import type { FC } from "react";

type Props = {
  title: string;
};

export const Example: FC<Props> = (props) => {
  return <p className="font-bold">{props.title}</p>;
};
```

### スタイリング

- Tailwind CSS のクラスで書く。条件付きのクラスは `classcat` で組み立てる
- microCMS の本文（HTML）に付けるクラスは、`src/libs/addClassNames.tsx` にまとめる

### ファイル名

- コンポーネント: `PascalCase.tsx`
- 関数: `camelCase.ts`

## テスト

| 種類                   | 場所     | 実行環境 | microCMS               |
| ---------------------- | -------- | -------- | ---------------------- |
| 関数・API Routes       | `tests/` | Node.js  | モック                 |
| コンポーネント・ページ | `tests/` | jsdom    | モック                 |
| E2E                    | `e2e/`   | Chromium | 実際のデータに接続する |

- **拡張子で実行環境が変わります。** `*.test.ts` は Node.js、画面を描画する `*.test.tsx` は jsdom で動きます。
- Vitest のタイムゾーンは、Vercel に合わせて UTC に固定しています。
- `Layout` と `next/image` のモックは `tests/helpers/mocks/`、記事のデータは `tests/helpers/posts.ts` の `createPost` を使います。
- E2E テストには、記事のタイトルや件数を直接書かないでください。記事を更新しただけで失敗するようになります。
- 不具合を直すときは、修正前に失敗するテストを先に書きます。

## Git の運用

- ブランチは `develop` から切り、PR も `develop` に出す
- ブランチ名は `feature/`・`fix/`・`refactor/`・`test/`・`docs/`・`chore/`・`ci/` で始める
- コミットメッセージは、[gitmoji](https://gitmoji.dev/) の絵文字と英語の要約で書く（例: `🐛 Show dates in JST regardless of the server time zone`）
- PR のタイトルと本文は日本語で書く
- PR のレビューには Pullfrog を使う（`.github/workflows/pullfrog.yml`）。このファイルは Pullfrog が生成したものなので、編集してよいと書かれている箇所以外は変更しない
- テストと lint は CI では動かないので、手元で実行する

## 既知の技術的負債

1. **App Router への移行が途中**
   - `about`・`privacy`・`disclaimer`・404 だけが移行済みです。
   - サイト全体の `<head>` の内容が `src/app/layout.tsx` と `src/pages/_app.tsx` の両方にあります。変更するときは両方を直してください。
2. **取得件数の上限を指定していない処理がある**
   - `getTags`・`getPostsByTag`・`searchPosts` は `limit` を指定していないので、microCMS の既定の10件までしか取得しません。
3. **使われていないものが残っている**
   - `src/utils/historyutil.ts`、依存パッケージの `prop-types`、`public/` の一部の画像
   - `dark:` のクラスは、ダークモードへの切り替えがないため効いていません。
