import { render, screen } from "@testing-library/react";
import type { GetStaticPathsContext, GetStaticPropsContext } from "next";
import { getPostsByTag, getTags } from "src/libs/microcms";
import TagNamePage, { getStaticPaths, getStaticProps } from "src/pages/tag/[tagName]";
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

describe("タグページの getStaticPaths", () => {
  it("タグ名を params で渡し、エンコードは Next.js に任せる", async () => {
    mockedGetTags.mockResolvedValue(TAGS);

    const result = await getStaticPaths({} as GetStaticPathsContext);

    expect(result).toEqual({
      paths: [{ params: { tagName: "TypeScript" } }, { params: { tagName: "CI/CD" } }, { params: { tagName: "C#" } }],
      fallback: "blocking",
    });
  });
});

describe("タグページの getStaticProps", () => {
  // Next.js は、URL の "/tag/C%23" をデコードした "C#" を params に入れて渡す
  it("タグ名に記号が入っていても、そのタグの記事を取得する", async () => {
    mockedGetTags.mockResolvedValue(TAGS);
    mockedGetPostsByTag.mockResolvedValue([]);

    const result = await getStaticProps({ params: { tagName: "C#" } } as GetStaticPropsContext);

    expect(mockedGetPostsByTag).toHaveBeenCalledWith("tag-csharp");
    expect(result).toEqual({ props: { data: [], tag: "C#" }, revalidate: 60 });
  });

  it("存在しないタグは notFound にする", async () => {
    mockedGetTags.mockResolvedValue(TAGS);

    const result = await getStaticProps({ params: { tagName: "Rust" } } as GetStaticPropsContext);

    expect(result).toEqual({ notFound: true, revalidate: 60 });
    expect(mockedGetPostsByTag).not.toHaveBeenCalled();
  });
});

describe("タグページの画面", () => {
  it("見出しに、タグ名を表示する", () => {
    render(<TagNamePage tag="TypeScript" data={[]} />);

    expect(screen.getByRole("heading", { level: 1, name: "TypeScriptのタグ一覧" })).toBeInTheDocument();
  });

  it("タグの記事を、ブログと作品でそれぞれのページへのリンクとして並べる", () => {
    render(<TagNamePage tag="TypeScript" data={[createPost("a"), createPost("b", { isProduct: true })]} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
  });

  it("記事のカードに、日本時間の公開日を表示する", () => {
    render(<TagNamePage tag="TypeScript" data={[createPost("a")]} />);

    // 公開日は UTC 2025年12月31日 20:00 = 日本時間 2026年1月1日 5:00
    expect(screen.getByText("2026年1月1日")).toBeInTheDocument();
  });

  it("記事が0件なら「見つからない」と表示する", () => {
    render(<TagNamePage tag="Rust" data={[]} />);

    expect(screen.getByText("該当記事は見つかりませんでした！")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });
});
