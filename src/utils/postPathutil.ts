import type { PostEndpoint } from "src/libs/microcms";

/** 記事のエンドポイントと、そのページのURLの対応 */
export const POST_BASE_PATH: Record<PostEndpoint, string> = {
  blogs: "/blog",
  works: "/work",
};
