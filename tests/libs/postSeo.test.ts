import { createPostMetadata, toOgImageUrl } from "src/libs/postSeo";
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

describe("createPostMetadata", () => {
  const post = createPost("a", {
    title: "Vitest 入門",
    tags: [{ tagName: "TypeScript" }] as ReturnType<typeof createPost>["tags"],
  });

  it("ページのタイトルは「記事のタイトル | Gabutech」、OGP のタイトルは記事のタイトルにする", () => {
    const metadata = createPostMetadata({ post, url: URL, description: "説明" });

    expect(metadata.title).toBe("Vitest 入門 | Gabutech");
    expect(metadata.openGraph?.title).toBe("Vitest 入門");
  });

  it("記事の URL・説明・サムネイルを OGP に使い、大きい画像のカードにする", () => {
    const metadata = createPostMetadata({ post, url: URL, description: "説明" });

    expect(metadata.alternates?.canonical).toBe(URL);
    expect(metadata.openGraph).toMatchObject({ type: "article", url: URL, description: "説明" });
    expect(metadata.openGraph?.images).toEqual([
      { url: "https://images.example.com/a.png?w=1200&h=630&fit=crop", width: 1200, height: 630, alt: "Vitest 入門" },
    ]);
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("公開日・更新日・タグを記事の情報として入れる", () => {
    const metadata = createPostMetadata({ post, url: URL, description: "説明" });

    expect(metadata.openGraph).toMatchObject({
      publishedTime: post.publishedAt,
      modifiedTime: post.revisedAt,
      tags: ["TypeScript"],
    });
  });

  // openGraph と twitter は、layout の内容と合成されず丸ごと置き換わる
  it("サイト共通の項目（サイト名・X のアカウント）も入れる", () => {
    const metadata = createPostMetadata({ post, url: URL, description: "説明" });

    expect(metadata.openGraph?.siteName).toBe("Gabutech");
    expect(metadata.twitter).toMatchObject({ site: "@gabu_ITengineer", creator: "@gabu_ITengineer" });
  });
});
