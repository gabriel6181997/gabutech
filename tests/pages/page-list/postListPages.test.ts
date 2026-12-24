// /blog・/product と、その2ページ目以降（/blog/page/[id]・/product/page/[id]）の getStaticProps
import type { GetStaticPropsContext } from "next";
import { getPostListProps } from "src/libs/postPages";
import * as blogIndex from "src/pages/blog/index";
import * as blogPage from "src/pages/blog/page/[id]";
import * as productIndex from "src/pages/product/index";
import * as productPage from "src/pages/product/page/[id]";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/postPages", () => {
  return { getPostListProps: vi.fn(), getPostListPaths: vi.fn() };
});

const mockedGetPostListProps = vi.mocked(getPostListProps);

afterEach(() => {
  vi.resetAllMocks();
});

describe("一覧ページの getStaticProps", () => {
  it.each([
    ["/blog", blogIndex, "blogs"],
    ["/product", productIndex, "product"],
  ] as const)("%s は1ページ目を表示する", async (_, page, endpoint) => {
    await page.getStaticProps({} as GetStaticPropsContext);

    expect(mockedGetPostListProps).toHaveBeenCalledWith(endpoint, "1");
  });

  it.each([
    ["/blog/page/[id]", blogPage, "blogs"],
    ["/product/page/[id]", productPage, "product"],
  ] as const)("%s は URL のページ番号を、数値にせずそのまま渡す", async (_, page, endpoint) => {
    // 数値への変換と、正しいページ番号かのチェックは getPostListProps で行う
    await page.getStaticProps({ params: { id: "abc" } } as GetStaticPropsContext);

    expect(mockedGetPostListProps).toHaveBeenCalledWith(endpoint, "abc");
  });
});
