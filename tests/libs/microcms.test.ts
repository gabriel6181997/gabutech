import { client } from "src/libs/client";
import { getPostsByMonth } from "src/libs/microcms";
import { afterEach, describe, expect, it, vi } from "vitest";

// 本物の microCMS には接続しない（API キーの環境変数もいらない）
vi.mock("src/libs/client", () => {
  return { client: { get: vi.fn() } };
});

const mockedGet = vi.mocked(client.get);

describe("getPostsByMonth", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("日本時間でその月に公開された記事を、ブログと作品の両方から取得する", async () => {
    mockedGet.mockImplementation(async ({ endpoint }) => {
      return { contents: [{ id: `${endpoint}-1` }] };
    });

    const posts = await getPostsByMonth("2026-01");

    const filters =
      "publishedAt[greater_than]2025-12-31T14:59:59.999Z[and]publishedAt[less_than]2026-01-31T15:00:00.000Z";
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries: { limit: 1000, filters } });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "works", queries: { limit: 1000, filters } });
    expect(posts).toEqual([{ id: "blogs-1" }, { id: "works-1" }]);
  });
});
