import { client } from "src/libs/client";
import {
  getLatestPosts,
  getPostDates,
  getPostsByMonth,
  getPostsByTag,
  getPostsPage,
  getTags,
  searchPosts,
} from "src/libs/microcms";
import { afterEach, describe, expect, it, vi } from "vitest";

// 本物の microCMS には接続しない（API キーの環境変数もいらない）
vi.mock("src/libs/client", () => {
  return { client: { get: vi.fn() } };
});

const mockedGet = vi.mocked(client.get);

/** エンドポイントごとに、"blogs-1" のような id の記事を1件返すようにする */
const mockOnePostPerEndpoint = () => {
  mockedGet.mockImplementation(async ({ endpoint }) => {
    return { contents: [{ id: `${endpoint}-1` }] };
  });
};

/** 記事のカードに必要な項目。本文（content）とタグ（tags）は画面で使わないので含めない */
const CARD_FIELDS = "id,title,image,publishedAt,revisedAt,isProduct";

afterEach(() => {
  vi.resetAllMocks();
});

describe("getTags", () => {
  it("既定の10件で切れないように、1000件まで取得する", async () => {
    mockedGet.mockResolvedValue({ contents: [] });

    await getTags();

    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "tags", queries: { limit: 1000 } });
  });
});

describe("getPostsPage", () => {
  it.each([
    [1, 0],
    [2, 9],
    [3, 18],
  ])("%i ページ目は offset %i から9件取得する", async (page, offset) => {
    mockedGet.mockResolvedValue({ contents: [] });

    await getPostsPage("blogs", page);

    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries: { offset, limit: 9 } });
  });
});

describe("getLatestPosts", () => {
  it("新しい順に指定した件数を取得する", async () => {
    mockedGet.mockResolvedValue({ contents: [] });

    await getLatestPosts("product", 3);

    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries: { limit: 3, orders: "-publishedAt" } });
  });
});

describe("getPostsByTag", () => {
  it("タグを含む記事を、ブログと作品の両方から取得してまとめる", async () => {
    mockOnePostPerEndpoint();

    const posts = await getPostsByTag("tag-1");

    const queries = { limit: 1000, filters: "tags[contains]tag-1", fields: CARD_FIELDS };
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries });
    expect(posts).toEqual([{ id: "blogs-1" }, { id: "product-1" }]);
  });
});

describe("searchPosts", () => {
  it("キーワードで、ブログと作品の両方を検索してまとめる", async () => {
    mockOnePostPerEndpoint();

    const posts = await searchPosts("TypeScript");

    const queries = { limit: 1000, q: "TypeScript", fields: CARD_FIELDS };
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries });
    expect(posts).toEqual([{ id: "blogs-1" }, { id: "product-1" }]);
  });
});

describe("getPostsByMonth", () => {
  it("日本時間でその月に公開された記事を、ブログと作品の両方から取得する", async () => {
    mockOnePostPerEndpoint();

    const posts = await getPostsByMonth("2026-01");

    const filters =
      "publishedAt[greater_than]2025-12-31T14:59:59.999Z[and]publishedAt[less_than]2026-01-31T15:00:00.000Z";
    const queries = { limit: 1000, filters, fields: CARD_FIELDS };
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries });
    expect(posts).toEqual([{ id: "blogs-1" }, { id: "product-1" }]);
  });

  it("正しい年月でなければ、microCMS を呼ばずに例外を投げる", () => {
    expect(() => {
      return getPostsByMonth("2026-13");
    }).toThrow();
    expect(mockedGet).not.toHaveBeenCalled();
  });
});

describe("記事のカード用に取得する項目", () => {
  it.each([
    {
      name: "searchPosts",
      fetchPosts: () => {
        return searchPosts("TypeScript");
      },
    },
    {
      name: "getPostsByMonth",
      fetchPosts: () => {
        return getPostsByMonth("2026-01");
      },
    },
    {
      name: "getPostsByTag",
      fetchPosts: () => {
        return getPostsByTag("tag-1");
      },
    },
  ])("$name は、画面で使わない本文とタグを取得しない", async ({ fetchPosts }) => {
    mockOnePostPerEndpoint();

    await fetchPosts();

    expect(mockedGet).toHaveBeenCalledTimes(2);
    for (const [request] of mockedGet.mock.calls) {
      const fields = String(request.queries?.fields).split(",");
      expect(fields).toContain("id");
      expect(fields).not.toContain("content");
      expect(fields).not.toContain("tags");
    }
  });
});

describe("getPostDates", () => {
  it("全記事の id と公開日だけを、ブログと作品の両方から取得してまとめる", async () => {
    mockOnePostPerEndpoint();

    const dates = await getPostDates();

    const queries = { limit: 1000, fields: "id,publishedAt" };
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "blogs", queries });
    expect(mockedGet).toHaveBeenCalledWith({ endpoint: "product", queries });
    expect(dates).toEqual([{ id: "blogs-1" }, { id: "product-1" }]);
  });
});
