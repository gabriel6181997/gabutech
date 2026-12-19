import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { PostList } from "src/components/blogandwork/PostList";
import type { Blog, Blogs } from "src/types/types";
import { describe, expect, it, vi } from "vitest";

// ヘッダーやサイドバー（データを取得する）は、このテストでは描画しない
vi.mock("src/components/layouts/Layout", () => {
  return {
    // 差し替える元のコンポーネント名に合わせるので、PascalCase のままにする
    // eslint-disable-next-line @typescript-eslint/naming-convention
    Layout: (props: { children: ReactNode }) => {
      return <main>{props.children}</main>;
    },
  };
});

// next/image は画像の最適化の設定が必要なので、ただの img にする
vi.mock("next/image", () => {
  return {
    default: (props: { src: string; alt: string }) => {
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={props.src} alt={props.alt} />;
    },
  };
});

const createPost = (id: string): Blog => {
  return {
    id,
    title: `記事 ${id}`,
    image: { url: `https://images.example.com/${id}.png`, width: 250, height: 141 },
    publishedAt: "2025-12-31T20:00:00.000Z",
    revisedAt: "2026-01-02T03:00:00.000Z",
  } as Blog;
};

const createPosts = (ids: string[], totalCount = ids.length): Blogs => {
  return { contents: ids.map(createPost), limit: 9, offset: 0, totalCount };
};

/** 記事カードの一覧（ページ送りは含まない） */
const getCardList = () => {
  return screen.getAllByRole("list")[0];
};

describe("PostList", () => {
  it("タイトルと、記事ごとのカードを表示する", () => {
    render(<PostList endpoint="blogs" title="Blog" posts={createPosts(["a", "b"])} />);

    expect(screen.getByRole("heading", { level: 1, name: "Blog" })).toBeInTheDocument();
    const cards = within(getCardList()).getAllByRole("listitem");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByRole("heading", { name: "記事 a" })).toBeInTheDocument();
  });

  it.each([
    ["blogs", "/blog/a"],
    ["works", "/work/a"],
  ] as const)("%s の記事カードは %s にリンクする", (endpoint, href) => {
    render(<PostList endpoint={endpoint} title="一覧" posts={createPosts(["a"])} />);

    expect(within(getCardList()).getByRole("link")).toHaveAttribute("href", href);
  });

  it("カードには、公開日と更新日を日本時間で表示する", () => {
    render(<PostList endpoint="blogs" title="Blog" posts={createPosts(["a"])} />);

    // 公開日は UTC 2025年12月31日 20:00 = 日本時間 2026年1月1日 5:00
    expect(screen.getByText("2026年1月1日")).toBeInTheDocument();
    expect(screen.getByText("2026年1月2日")).toBeInTheDocument();
  });

  it("記事が9件以下のときは、ページ送りを表示しない", () => {
    render(<PostList endpoint="blogs" title="Blog" posts={createPosts(["a"], 9)} />);

    expect(screen.getAllByRole("list")).toHaveLength(1);
  });

  it("記事が10件以上のときは、ページ送りを表示する", () => {
    render(<PostList endpoint="works" title="Work" posts={createPosts(["a"], 10)} />);

    const pagination = screen.getAllByRole("list")[1];
    expect(within(pagination).getByRole("link", { name: "2" })).toHaveAttribute("href", "/work/page/2");
  });
});
