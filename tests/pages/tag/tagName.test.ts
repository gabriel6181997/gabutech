import type { GetStaticPathsContext, GetStaticPropsContext } from "next";
import { getPostsByTag, getTags } from "src/libs/microcms";
import { getStaticPaths, getStaticProps } from "src/pages/tag/[tagName]";
import type { Tags } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/microcms", () => {
  return { getTags: vi.fn(), getPostsByTag: vi.fn() };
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
