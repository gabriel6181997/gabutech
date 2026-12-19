import { searchPosts } from "src/libs/microcms";
import handler from "src/pages/api/search";
import { afterEach, describe, expect, it, vi } from "vitest";

import { callHandler, createReq } from "../../helpers/nextApi";

vi.mock("src/libs/microcms", () => {
  return { searchPosts: vi.fn() };
});

const mockedSearchPosts = vi.mocked(searchPosts);

describe("GET /api/search", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("キーワードで記事を検索して返す", async () => {
    const posts = [{ id: "blog-1" }] as Awaited<ReturnType<typeof searchPosts>>;
    mockedSearchPosts.mockResolvedValue(posts);

    const res = await callHandler(handler, createReq("GET", { q: "TypeScript" }));

    expect(mockedSearchPosts).toHaveBeenCalledWith("TypeScript");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(posts);
  });

  it("キーワードの前後の空白を取り除く", async () => {
    mockedSearchPosts.mockResolvedValue([]);

    await callHandler(handler, createReq("GET", { q: "  TypeScript　" }));

    expect(mockedSearchPosts).toHaveBeenCalledWith("TypeScript");
  });

  it("100文字までは検索する", async () => {
    mockedSearchPosts.mockResolvedValue([]);

    const res = await callHandler(handler, createReq("GET", { q: "あ".repeat(100) }));

    expect(res.status).toHaveBeenCalledWith(200);
  });

  it.each([
    ["キーワードがない", {}],
    ["キーワードが空文字", { q: "" }],
    ["キーワードが空白だけ", { q: "   " }],
    ["キーワードが101文字", { q: "あ".repeat(101) }],
    ["キーワードが複数ある", { q: ["a", "b"] }],
  ])("%s ときは 400 を返し、検索しない", async (_, query) => {
    const res = await callHandler(handler, createReq("GET", query));

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockedSearchPosts).not.toHaveBeenCalled();
  });
});
