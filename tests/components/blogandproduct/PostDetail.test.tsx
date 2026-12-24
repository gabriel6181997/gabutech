import { render, screen, within } from "@testing-library/react";
import { PostDetail } from "src/components/blogandproduct/PostDetail";
import type { TableOfContentsType } from "src/types/types";
import { describe, expect, it, vi } from "vitest";

import { createPost } from "../../helpers/posts";

vi.mock("src/components/layouts/Layout", () => {
  return import("../../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

const TABLE_OF_CONTENTS: TableOfContentsType = [
  { text: "はじめに", id: "intro", level: "h2" },
  { text: "まとめ", id: "summary", level: "h2" },
];

const renderPostDetail = (props: { tableOfContents?: TableOfContentsType; parsedHtml?: string } = {}) => {
  const post = createPost("a", {
    title: "Vitest 入門",
    tags: [{ tagName: "TypeScript" }, { tagName: "テスト" }] as ReturnType<typeof createPost>["tags"],
  });
  return render(
    <PostDetail
      post={post}
      tableOfContents={props.tableOfContents ?? TABLE_OF_CONTENTS}
      parsedHtml={props.parsedHtml ?? '<h2 id="intro">はじめに</h2><p>本文です。</p>'}
      url="https://gabutech.vercel.app/blog/a"
      description="本文です。"
    />,
  );
};

describe("PostDetail", () => {
  it("タイトルとアイキャッチ画像を表示する", () => {
    renderPostDetail();

    expect(screen.getByRole("heading", { level: 1, name: "Vitest 入門" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Vitest 入門" })).toHaveAttribute("src", "https://images.example.com/a.png");
  });

  it("タグを表示する", () => {
    renderPostDetail();

    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("テスト")).toBeInTheDocument();
  });

  it("公開日と更新日を日本時間で表示する", () => {
    renderPostDetail();

    // 公開日は UTC 2025年12月31日 20:00 = 日本時間 2026年1月1日 5:00
    expect(screen.getByText("2026年1月1日")).toBeInTheDocument();
    expect(screen.getByText("2026年1月2日")).toBeInTheDocument();
  });

  it("目次の項目を、本文の見出しへのリンクとして並べる", () => {
    renderPostDetail();

    expect(screen.getByRole("heading", { name: "目次" })).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    expect(
      links.map((link) => {
        return { text: link.textContent, href: link.getAttribute("href") };
      }),
    ).toEqual([
      { text: "はじめに", href: "#intro" },
      { text: "まとめ", href: "#summary" },
    ]);
  });

  it("目次が空なら、目次の見出しを表示しない", () => {
    renderPostDetail({ tableOfContents: [] });

    expect(screen.queryByRole("heading", { name: "目次" })).not.toBeInTheDocument();
  });

  it("本文の HTML をそのまま表示する", () => {
    renderPostDetail();

    const article = screen.getByRole("article");
    expect(within(article).getByRole("heading", { level: 2, name: "はじめに" })).toHaveAttribute("id", "intro");
    expect(within(article).getByText("本文です。")).toBeInTheDocument();
  });
});
