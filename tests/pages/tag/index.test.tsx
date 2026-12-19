import { render, screen } from "@testing-library/react";
import { getTags } from "src/libs/microcms";
import TagPage, { getStaticProps } from "src/pages/tag/index";
import type { Tags } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/microcms", () => {
  return { getTags: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../../helpers/mocks/Layout");
});

const TAGS = {
  contents: [
    { id: "tag-ts", tagName: "TypeScript" },
    { id: "tag-grad", tagName: "大学院" },
    { id: "tag-cicd", tagName: "CI/CD" },
  ],
  limit: 10,
  offset: 0,
  totalCount: 3,
} as Tags;

afterEach(() => {
  vi.resetAllMocks();
});

describe("タグ一覧ページの getStaticProps", () => {
  it("すべてのタグを取得する", async () => {
    vi.mocked(getTags).mockResolvedValue(TAGS);

    const result = await getStaticProps();

    expect(result).toEqual({ props: { tags: TAGS }, revalidate: 60 });
  });
});

describe("タグ一覧ページ", () => {
  it("見出しと、すべてのタグを表示する", () => {
    render(<TagPage tags={TAGS} />);

    expect(screen.getByRole("heading", { level: 1, name: "タグ一覧" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  it("各タグを、エンコードしたタグページの URL へのリンクにする", () => {
    render(<TagPage tags={TAGS} />);

    expect(screen.getByRole("link", { name: "TypeScript" })).toHaveAttribute("href", "/tag/TypeScript");
    expect(screen.getByRole("link", { name: "大学院" })).toHaveAttribute("href", "/tag/%E5%A4%A7%E5%AD%A6%E9%99%A2");
    expect(screen.getByRole("link", { name: "CI/CD" })).toHaveAttribute("href", "/tag/CI%2FCD");
  });
});
