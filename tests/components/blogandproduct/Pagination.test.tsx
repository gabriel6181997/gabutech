import { render, screen } from "@testing-library/react";
import { Pagination } from "src/components/blogandproduct/Pagination";
import { describe, expect, it } from "vitest";

const getPageLinks = () => {
  return screen.queryAllByRole("link").map((link) => {
    return { text: link.textContent, href: link.getAttribute("href") };
  });
};

describe("Pagination", () => {
  it("1ページ9件で、各ページへのリンクを並べる", () => {
    render(<Pagination totalCount={27} basePath="/blog" />);

    expect(getPageLinks()).toEqual([
      { text: "1", href: "/blog/page/1" },
      { text: "2", href: "/blog/page/2" },
      { text: "3", href: "/blog/page/3" },
    ]);
  });

  it.each([
    [0, 0],
    [1, 1],
    [9, 1],
    [10, 2],
    [18, 2],
    [19, 3],
  ])("記事が %i 件のときは %i ページにする", (totalCount, pageCount) => {
    render(<Pagination totalCount={totalCount} basePath="/blog" />);

    expect(getPageLinks()).toHaveLength(pageCount);
  });

  it("basePath に合わせてリンク先を作る", () => {
    render(<Pagination totalCount={10} basePath="/product" />);

    expect(
      getPageLinks().map((link) => {
        return link.href;
      }),
    ).toEqual(["/product/page/1", "/product/page/2"]);
  });
});
