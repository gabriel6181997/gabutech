import { createPostSeo, toOgImageUrl } from "src/libs/postSeo";
import { describe, expect, it } from "vitest";

import { createPost } from "../helpers/posts";

const URL = "https://gabutech.vercel.app/blog/a";

describe("toOgImageUrl", () => {
  it("microCMS の画像 API で、1200×630 に切り抜く", () => {
    expect(toOgImageUrl("https://images.microcms-assets.io/assets/x/thumb.jpg")).toBe(
      "https://images.microcms-assets.io/assets/x/thumb.jpg?w=1200&h=630&fit=crop",
    );
  });

  it("元の URL にクエリがあっても、壊さずに付け足す", () => {
    expect(toOgImageUrl("https://images.example.com/a.png?fm=png&w=300")).toBe(
      "https://images.example.com/a.png?fm=png&w=1200&h=630&fit=crop",
    );
  });
});

describe("createPostSeo", () => {
  const post = createPost("a", {
    title: "Vitest 入門",
    tags: [{ tagName: "TypeScript" }] as ReturnType<typeof createPost>["tags"],
  });

  it("ページのタイトルは「記事のタイトル | Gabutech」、OGP のタイトルは記事のタイトルにする", () => {
    const seo = createPostSeo({ post, url: URL, description: "説明" });

    expect(seo.title).toBe("Vitest 入門 | Gabutech");
    expect(seo.openGraph?.title).toBe("Vitest 入門");
  });

  it("記事の URL・説明・サムネイルを OGP に使い、大きい画像のカードにする", () => {
    const seo = createPostSeo({ post, url: URL, description: "説明" });

    expect(seo.canonical).toBe(URL);
    expect(seo.openGraph).toMatchObject({ type: "article", url: URL, description: "説明" });
    expect(seo.openGraph?.images).toEqual([
      { url: "https://images.example.com/a.png?w=1200&h=630&fit=crop", width: 1200, height: 630, alt: "Vitest 入門" },
    ]);
    expect(seo.twitter?.cardType).toBe("summary_large_image");
  });

  it("公開日・更新日・タグを記事の情報として入れる", () => {
    const seo = createPostSeo({ post, url: URL, description: "説明" });

    expect(seo.openGraph?.article).toEqual({
      publishedTime: post.publishedAt,
      modifiedTime: post.revisedAt,
      tags: ["TypeScript"],
    });
  });
});
