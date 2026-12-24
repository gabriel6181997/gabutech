// ブラウザ側からも読み込むので、microCMS のクライアント（API キー）に依存させないこと

/** 記事のエンドポイント（ブログと作品） */
export type PostEndpoint = "blogs" | "product";

/** 一覧ページの1ページあたりの記事数 */
export const POSTS_PER_PAGE = 9;

/** 記事のエンドポイントと、そのページのURLの対応 */
export const POST_BASE_PATH: Record<PostEndpoint, string> = {
  blogs: "/blog",
  product: "/product",
};
