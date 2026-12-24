import { render, screen, within } from "@testing-library/react";
import type { GetStaticPropsContext } from "next";
import { getLatestPosts, getTop } from "src/libs/microcms";
import Home, { getStaticProps } from "src/pages/index";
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

describe("トップページの getStaticProps", () => {
  it("トップの情報と、ブログと作品の最新3件ずつを取得する", async () => {
    vi.mocked(getTop).mockResolvedValue(TOP);
    vi.mocked(getLatestPosts).mockImplementation(async (endpoint) => {
      return endpoint === "blogs" ? BLOGS : PRODUCTS;
    });

    const result = await getStaticProps({} as GetStaticPropsContext);

    expect(getLatestPosts).toHaveBeenCalledWith("blogs", 3);
    expect(getLatestPosts).toHaveBeenCalledWith("product", 3);
    expect(result).toEqual({ props: { top: TOP, blogData: BLOGS, productData: PRODUCTS }, revalidate: 60 });
  });
});

describe("トップページ", () => {
  const renderHome = () => {
    return render(<Home top={TOP} blogData={BLOGS} productData={PRODUCTS} />);
  };

  /** 見出し（Blog / Product）のあるセクション */
  const getSection = (heading: string) => {
    return screen.getByRole("heading", { level: 2, name: heading }).closest("section") as HTMLElement;
  };

  it("About・Blog・Product の見出しは、下線の幅を固定しない（文字が長いと下線が途中で切れるため）", () => {
    renderHome();

    for (const name of ["About", "Blog", "Product"]) {
      const heading = screen.getByRole("heading", { level: 2, name });
      expect(heading.className).not.toMatch(/max-w-\[/);
      expect(heading).toHaveClass("w-fit");
    }
  });

  it("名前をページの見出し（h1）にし、h1 はそれだけにする", () => {
    renderHome();

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("ガブリエル");
  });

  it("肩書き・キャッチコピー・自己紹介を表示する", () => {
    renderHome();

    expect(screen.getByText("NAIST M1生・越境駆け出しエンジニア")).toBeInTheDocument();
    expect(screen.getByText("キャッチコピーです。")).toBeInTheDocument();
    expect(screen.getByText("自己紹介です。")).toBeInTheDocument();
  });

  it("SNS のリンクに、トップの情報の URL を使う", () => {
    renderHome();

    const about = getSection("About");
    expect(within(about).getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example");
    expect(within(about).getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/example/",
    );
    expect(within(about).getByRole("link", { name: /MORE/ })).toHaveAttribute("href", "/about");
  });

  it("自分の写真は、幅 200 で元の縦横比を保つ", () => {
    renderHome();

    // 元の写真は 400×600 なので、幅 200 なら高さ 300
    const photo = screen.getByRole("img", { name: "self" });
    expect(photo).toHaveAttribute("src", "https://images.example.com/self.png");
    expect(photo).toHaveAttribute("width", "200");
    expect(photo).toHaveAttribute("height", "300");
  });

  it("ブログの最新記事を、記事ページへのリンクとして並べ、一覧へのリンクを置く", () => {
    renderHome();

    const blog = getSection("Blog");
    expect(within(blog).getAllByRole("listitem")).toHaveLength(3);
    expect(within(blog).getByRole("link", { name: /記事 b1/ })).toHaveAttribute("href", "/blog/b1");
    expect(within(blog).getByRole("link", { name: "MORE" })).toHaveAttribute("href", "/blog");
  });

  it("作品の最新記事を、作品ページへのリンクとして並べ、一覧へのリンクを置く", () => {
    renderHome();

    const product = getSection("Product");
    expect(within(product).getAllByRole("listitem")).toHaveLength(1);
    expect(within(product).getByRole("link", { name: /記事 w1/ })).toHaveAttribute("href", "/product/w1");
    expect(within(product).getByRole("link", { name: "MORE" })).toHaveAttribute("href", "/product");
  });
});
