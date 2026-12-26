// /blog・/product と、その2ページ目以降（/blog/page/[id]・/product/page/[id]）
import { render, screen } from "@testing-library/react";
import * as blogPage from "src/app/blog/page";
import * as blogNumberedPage from "src/app/blog/page/[id]/page";
import * as productPage from "src/app/product/page";
import * as productNumberedPage from "src/app/product/page/[id]/page";
import { getPostListPage, getPostListPageParams } from "src/libs/postPages";
import type { Blogs } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../helpers/posts";

vi.mock("src/libs/postPages", () => {
  return { getPostListPage: vi.fn(), getPostListPageParams: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../helpers/mocks/nextImage");
});

const mockedGetPostListPage = vi.mocked(getPostListPage);
const POSTS = { contents: [createPost("a")], limit: 9, offset: 0, totalCount: 1 } as Blogs;
const NOT_FOUND = /NEXT_HTTP_ERROR_FALLBACK;404/;

afterEach(() => {
  vi.resetAllMocks();
});

describe.each([
  { path: "/blog", page: blogPage, endpoint: "blogs", title: "Blog" },
  { path: "/product", page: productPage, endpoint: "product", title: "Product" },
] as const)("$path", ({ path, page, endpoint, title }) => {
  it("1ページ目の記事を表示する", async () => {
    mockedGetPostListPage.mockResolvedValue(POSTS);

    render(await page.default());

    expect(mockedGetPostListPage).toHaveBeenCalledWith(endpoint, "1");
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /記事 a/ })).toHaveAttribute("href", `${path}/a`);
  });
});

describe.each([
  { path: "/blog/page/[id]", page: blogNumberedPage, endpoint: "blogs" },
  { path: "/product/page/[id]", page: productNumberedPage, endpoint: "product" },
] as const)("$path", ({ page, endpoint }) => {
  it("URL のページ番号の記事を表示する", async () => {
    mockedGetPostListPage.mockResolvedValue(POSTS);

    render(await page.default({ params: Promise.resolve({ id: "2" }) }));

    expect(mockedGetPostListPage).toHaveBeenCalledWith(endpoint, "2");
    expect(screen.getByRole("link", { name: /記事 a/ })).toBeInTheDocument();
  });

  it("存在しないページは 404 にする", async () => {
    mockedGetPostListPage.mockResolvedValue(null);

    await expect(page.default({ params: Promise.resolve({ id: "abc" }) })).rejects.toThrow(NOT_FOUND);
  });

  it("ビルド時に、すべてのページ番号のページを作る", async () => {
    vi.mocked(getPostListPageParams).mockResolvedValue([{ id: "1" }]);

    expect(await page.generateStaticParams()).toEqual([{ id: "1" }]);
    expect(getPostListPageParams).toHaveBeenCalledWith(endpoint);
  });
});
