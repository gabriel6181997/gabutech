import { getPostsByMonth } from "src/libs/microcms";
import handler from "src/pages/api/posts-by-month";
import { afterEach, describe, expect, it, vi } from "vitest";

import { callHandler, createReq } from "../../helpers/nextApi";

vi.mock("src/libs/microcms", () => {
  return { getPostsByMonth: vi.fn() };
});

const mockedGetPostsByMonth = vi.mocked(getPostsByMonth);

describe("GET /api/posts-by-month", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("指定した月の記事を返す", async () => {
    const posts = [{ id: "blog-1" }] as Awaited<ReturnType<typeof getPostsByMonth>>;
    mockedGetPostsByMonth.mockResolvedValue(posts);

    const res = await callHandler(handler, createReq("GET", { month: "2026-12" }));

    expect(mockedGetPostsByMonth).toHaveBeenCalledWith("2026-12");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(posts);
  });

  it.each([
    ["月がない", {}],
    ["月が0埋めされていない", { month: "2026-1" }],
    ["13月", { month: "2026-13" }],
    ["0月", { month: "2026-00" }],
    ["年月ではない", { month: "abc" }],
    ["日付まで含む", { month: "2026-12-01" }],
  ])("%s ときは 400 を返し、記事を取得しない", async (_, query) => {
    const res = await callHandler(handler, createReq("GET", query));

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockedGetPostsByMonth).not.toHaveBeenCalled();
  });
});
