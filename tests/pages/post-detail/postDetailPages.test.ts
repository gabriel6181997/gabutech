// ブログと作品の詳細ページ（/blog/[id]・/product/[id]）の getStaticPaths と getStaticProps
import type { GetStaticPathsContext, GetStaticPropsContext } from "next";
import { getPostDetailPaths, getPostDetailProps } from "src/libs/postPages";
import * as blogDetail from "src/pages/blog/[id]";
import * as productDetail from "src/pages/product/[id]";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/postPages", () => {
  return { getPostDetailPaths: vi.fn(), getPostDetailProps: vi.fn() };
});

afterEach(() => {
  vi.resetAllMocks();
});

describe.each([
  { path: "/blog/[id]", page: blogDetail, endpoint: "blogs" },
  { path: "/product/[id]", page: productDetail, endpoint: "product" },
] as const)("$path", ({ page, endpoint }) => {
  it(`getStaticPaths は ${endpoint} の記事のパスを作る`, async () => {
    const paths = { paths: ["/x/a"], fallback: "blocking" as const };
    vi.mocked(getPostDetailPaths).mockResolvedValue(paths);

    const result = await page.getStaticPaths({} as GetStaticPathsContext);

    expect(getPostDetailPaths).toHaveBeenCalledWith(endpoint);
    expect(result).toBe(paths);
  });

  it(`getStaticProps は URL の id で ${endpoint} の記事を取得する`, async () => {
    const props = { notFound: true as const, revalidate: 60 };
    vi.mocked(getPostDetailProps).mockResolvedValue(props);

    const result = await page.getStaticProps({ params: { id: "abc123" } } as GetStaticPropsContext);

    expect(getPostDetailProps).toHaveBeenCalledWith(endpoint, "abc123");
    expect(result).toBe(props);
  });
});
