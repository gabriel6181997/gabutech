import { render, screen } from "@testing-library/react";
import TagPage, { generateStaticParams } from "src/app/tag/[tagName]/page";
import { getPostsByTag, getTags } from "src/libs/microcms";
import type { Tags } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../../helpers/posts";

vi.mock("src/libs/microcms", () => {
  return { getTags: vi.fn(), getPostsByTag: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

const mockedGetTags = vi.mocked(getTags);
const mockedGetPostsByTag = vi.mocked(getPostsByTag);

const TAGS = {
  contents: [
    { id: "tag-ts", tagName: "TypeScript" },
    { id: "tag-cicd", tagName: "CI/CD" },
    { id: "tag-csharp", tagName: "C#" },
  ],
  limit: 10,
  offset: 0,
  totalCount: 3,
} as Tags;

afterEach(() => {
  vi.resetAllMocks();
});

/** URL の "/tag/<param>" を開いたときの画面を描画する。param は、App Router と同じくエンコードされたままの値 */
const renderTagPage = async (param: string, posts: Awaited<ReturnType<typeof getPostsByTag>> = []) => {
  mockedGetTags.mockResolvedValue(TAGS);
  mockedGetPostsByTag.mockResolvedValue(posts);
  return render(await TagPage({ params: Promise.resolve({ tagName: param }) }));
};

describe("タグページの generateStaticParams", () => {
  it("タグ名をそのまま渡し、エンコードは Next.js に任せる", async () => {
    mockedGetTags.mockResolvedValue(TAGS);

    expect(await generateStaticParams()).toEqual([{ tagName: "TypeScript" }, { tagName: "CI/CD" }, { tagName: "C#" }]);
  });
});

describe("タグページ", () => {
  it.each([
    ["TypeScript", "tag-ts", "TypeScript"],
    ["CI%2FCD", "tag-cicd", "CI/CD"],
    ["C%23", "tag-csharp", "C#"],
  ])("/tag/%s で、そのタグの記事を取得し、見出しにタグ名を表示する", async (param, tagId, tagName) => {
    await renderTagPage(param);

    expect(mockedGetPostsByTag).toHaveBeenCalledWith(tagId);
    expect(screen.getByRole("heading", { level: 1, name: `${tagName}のタグ一覧` })).toBeInTheDocument();
  });

  it.each(["Rust", "%"])("存在しないタグ（/tag/%s）は 404 にする", async (param) => {
    await expect(renderTagPage(param)).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(mockedGetPostsByTag).not.toHaveBeenCalled();
  });

  it("タグの記事を、ブログと作品でそれぞれのページへのリンクとして並べる", async () => {
    await renderTagPage("TypeScript", [createPost("a"), createPost("b", { isProduct: true })]);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
  });

  it("記事のカードに、日本時間の公開日を表示する", async () => {
    await renderTagPage("TypeScript", [createPost("a")]);

    // 公開日は UTC 2025年12月31日 20:00 = 日本時間 2026年1月1日 5:00
    expect(screen.getByText("2026年1月1日")).toBeInTheDocument();
  });

  it("記事が0件なら「見つからない」と表示する", async () => {
    await renderTagPage("TypeScript", []);

    expect(screen.getByText("該当記事は見つかりませんでした！")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
