// ブログと作品の詳細ページ（/blog/[id]・/product/[id]）
import { render, screen } from "@testing-library/react";
import * as blogDetail from "src/app/blog/[id]/page";
import * as productDetail from "src/app/product/[id]/page";
import { getPostDetail, getPostDetailParams } from "src/libs/postPages";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../helpers/posts";

vi.mock("src/libs/postPages", () => {
  return { getPostDetail: vi.fn(), getPostDetailParams: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../helpers/mocks/nextImage");
});

const DETAIL = {
  post: createPost("abc123"),
  tableOfContents: [],
  parsedHtml: "<p>本文です。</p>",
  url: "https://gabutech.vercel.app/blog/abc123",
  description: "本文です。",
};

const createProps = () => {
  return { params: Promise.resolve({ id: "abc123" }) };
};

afterEach(() => {
  vi.resetAllMocks();
});

describe.each([
  { path: "/blog/[id]", page: blogDetail, endpoint: "blogs" },
  { path: "/product/[id]", page: productDetail, endpoint: "product" },
] as const)("$path", ({ page, endpoint }) => {
  it(`URL の id で ${endpoint} の記事を取得して表示する`, async () => {
    vi.mocked(getPostDetail).mockResolvedValue(DETAIL);

    render(await page.default(createProps()));

    expect(getPostDetail).toHaveBeenCalledWith(endpoint, "abc123");
    expect(screen.getByRole("heading", { level: 1, name: "記事 abc123" })).toBeInTheDocument();
    expect(screen.getByText("本文です。")).toBeInTheDocument();
  });

  it("<head> に、記事のタイトルと URL を使う", async () => {
    vi.mocked(getPostDetail).mockResolvedValue(DETAIL);

    const metadata = await page.generateMetadata(createProps());

    expect(getPostDetail).toHaveBeenCalledWith(endpoint, "abc123");
    expect(metadata.title).toBe("記事 abc123 | Gabutech");
    expect(metadata.alternates?.canonical).toBe(DETAIL.url);
  });

  it("存在しない記事は 404 にし、<head> はサイト共通の内容のままにする", async () => {
    vi.mocked(getPostDetail).mockResolvedValue(null);

    await expect(page.default(createProps())).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(await page.generateMetadata(createProps())).toEqual({});
  });

  it(`ビルド時に ${endpoint} の記事のページを作る`, async () => {
    vi.mocked(getPostDetailParams).mockResolvedValue([{ id: "a" }]);

    expect(await page.generateStaticParams()).toEqual([{ id: "a" }]);
    expect(getPostDetailParams).toHaveBeenCalledWith(endpoint);
  });
});
