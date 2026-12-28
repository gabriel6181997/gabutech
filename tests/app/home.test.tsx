import { render, screen, within } from "@testing-library/react";
import HomePage from "src/app/page";
import { getLatestPosts, getTop } from "src/libs/microcms";
import type { Blogs, Products, Top } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../helpers/posts";

vi.mock("src/libs/microcms", () => {
  return { getTop: vi.fn(), getLatestPosts: vi.fn() };
});
vi.mock("next/image", () => {
  return import("../helpers/mocks/nextImage");
});

const TOP = {
  title: "NAIST M1生・越境駆け出しエンジニア",
  catchcopy: "<p>キャッチコピーです。</p>",
  aboutdescription: "<p>自己紹介です。</p>",
  firstviewimage: { url: "https://images.example.com/firstview.png", width: 550, height: 550 },
  selfportrait: { url: "https://images.example.com/self.png", width: 400, height: 600 },
  githublink: "https://github.com/example",
  linkedInlink: "https://www.linkedin.com/in/example/",
} as Top;

const createList = (ids: string[], isProduct = false) => {
  return {
    contents: ids.map((id) => {
      return createPost(id, { isProduct });
    }),
    limit: 3,
    offset: 0,
    totalCount: ids.length,
  };
};

const BLOGS = createList(["b1", "b2", "b3"]) as Blogs;
const PRODUCTS = createList(["w1"], true) as Products;

afterEach(() => {
  vi.resetAllMocks();
});

describe("トップページ", () => {
  const renderHome = async (top = TOP) => {
    vi.mocked(getTop).mockResolvedValue(top);
    vi.mocked(getLatestPosts).mockImplementation(async (endpoint) => {
      return endpoint === "blogs" ? BLOGS : PRODUCTS;
    });
    return render(await HomePage());
  };

  it("ブログと作品の最新3件ずつを取得する", async () => {
    await renderHome();

    expect(getLatestPosts).toHaveBeenCalledWith("blogs", 3);
    expect(getLatestPosts).toHaveBeenCalledWith("product", 3);
  });

  /** 見出し（Blog / Product）のあるセクション */
  const getSection = (heading: string) => {
    return screen.getByRole("heading", { level: 2, name: heading }).closest("section") as HTMLElement;
  };

  it("About・Blog・Product の見出しは、下線の幅を固定しない（文字が長いと下線が途中で切れるため）", async () => {
    await renderHome();

    for (const name of ["About", "Blog", "Product"]) {
      const heading = screen.getByRole("heading", { level: 2, name });
      expect(heading.className).not.toMatch(/max-w-\[/);
      expect(heading).toHaveClass("w-fit");
    }
  });

  it("名前をページの見出し（h1）にし、h1 はそれだけにする", async () => {
    await renderHome();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ガブリエル");
  });

  it("肩書き・キャッチコピー・自己紹介を表示する", async () => {
    await renderHome();

    expect(screen.getByText("NAIST M1生・越境駆け出しエンジニア")).toBeInTheDocument();
    expect(screen.getByText("キャッチコピーです。")).toBeInTheDocument();
    expect(screen.getByText("自己紹介です。")).toBeInTheDocument();
  });

  it("microCMS の HTML に危険なものがあれば、消して表示する", async () => {
    await renderHome({
      ...TOP,
      catchcopy: '<p>キャッチコピー<img src="x" onerror="alert(1)"></p>',
      aboutdescription: '<p>自己紹介<img src="x" onerror="alert(1)"></p>',
    });

    expect(screen.getByText("キャッチコピー")).toBeInTheDocument();
    expect(screen.getByText("自己紹介")).toBeInTheDocument();
    expect(document.querySelector("[onerror]")).toBeNull();
  });

  it("Google の検索結果に出すサイト名を、構造化データで伝える", async () => {
    await renderHome();

    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].innerHTML)).toEqual({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Gabutech",
      alternateName: "gabutech.vercel.app",
      url: "https://gabutech.vercel.app/",
    });
  });

  it("SNS のリンクに、トップの情報の URL を使う", async () => {
    await renderHome();

    const about = getSection("About");
    expect(within(about).getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example");
    expect(within(about).getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/example/",
    );
    expect(within(about).getByRole("link", { name: /MORE/ })).toHaveAttribute("href", "/about");
  });

  it("自分の写真は、幅 200 で元の縦横比を保つ", async () => {
    await renderHome();

    // 元の写真は 400×600 なので、幅 200 なら高さ 300
    const photo = screen.getByRole("img", { name: "self" });
    expect(photo).toHaveAttribute("src", "https://images.example.com/self.png");
    expect(photo).toHaveAttribute("width", "200");
    expect(photo).toHaveAttribute("height", "300");
  });

  it("ブログの最新記事を、記事ページへのリンクとして並べ、一覧へのリンクを置く", async () => {
    await renderHome();

    const blog = getSection("Blog");
    expect(within(blog).getAllByRole("listitem")).toHaveLength(3);
    expect(within(blog).getByRole("link", { name: /記事 b1/ })).toHaveAttribute("href", "/blog/b1");
    expect(within(blog).getByRole("link", { name: "MORE" })).toHaveAttribute("href", "/blog");
  });

  it("作品の最新記事を、作品ページへのリンクとして並べ、一覧へのリンクを置く", async () => {
    await renderHome();

    const product = getSection("Product");
    expect(within(product).getAllByRole("listitem")).toHaveLength(1);
    expect(within(product).getByRole("link", { name: /記事 w1/ })).toHaveAttribute("href", "/product/w1");
    expect(within(product).getByRole("link", { name: "MORE" })).toHaveAttribute("href", "/product");
  });
});
