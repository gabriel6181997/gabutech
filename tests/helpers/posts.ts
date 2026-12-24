// テスト用の記事データ
import type { Blog } from "src/types/types";

/** id から、タイトルや画像の URL を決めた記事を作る。isProduct が true なら作品として扱われる */
export const createPost = (id: string, overrides: Partial<Blog> = {}): Blog => {
  return {
    id,
    title: `記事 ${id}`,
    content: "",
    isProduct: false,
    image: { url: `https://images.example.com/${id}.png`, width: 1200, height: 675 },
    createdAt: "2025-12-31T20:00:00.000Z",
    updatedAt: "2026-01-02T03:00:00.000Z",
    publishedAt: "2025-12-31T20:00:00.000Z",
    revisedAt: "2026-01-02T03:00:00.000Z",
    ...overrides,
  };
};
