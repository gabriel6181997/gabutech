import { fetchPostDates, fetchPostsByMonth, fetchProfileCard, fetchSearchResults, fetchTags } from "src/libs/apiClient";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockedFetch = vi.fn<typeof fetch>();

const jsonResponse = (body: unknown, status = 200) => {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
};

beforeEach(() => {
  vi.stubGlobal("fetch", mockedFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
  mockedFetch.mockReset();
});

describe("apiClient", () => {
  it.each([
    { name: "fetchProfileCard", fetcher: fetchProfileCard, path: "/api/profile-card" },
    { name: "fetchTags", fetcher: fetchTags, path: "/api/tags" },
    { name: "fetchPostDates", fetcher: fetchPostDates, path: "/api/post-dates" },
  ])("$name は $path を呼び、JSON を返す", async ({ fetcher, path }) => {
    mockedFetch.mockResolvedValue(jsonResponse({ ok: true }));

    await expect(fetcher()).resolves.toEqual({ ok: true });
    expect(mockedFetch).toHaveBeenCalledWith(path);
  });

  it("fetchPostsByMonth は月をクエリにする", async () => {
    mockedFetch.mockResolvedValue(jsonResponse([]));

    await fetchPostsByMonth("2026-12");

    expect(mockedFetch).toHaveBeenCalledWith("/api/posts-by-month?month=2026-12");
  });

  it("fetchSearchResults はキーワードをエンコードしてクエリにする", async () => {
    mockedFetch.mockResolvedValue(jsonResponse([]));

    await fetchSearchResults("Next.js & React 入門");

    // 「&」がクエリの区切りと間違われないように、%26 になっていること
    expect(mockedFetch).toHaveBeenCalledWith("/api/search?q=Next.js+%26+React+%E5%85%A5%E9%96%80");
  });

  it("レスポンスがエラーなら、パスとステータスを含む例外を投げる", async () => {
    mockedFetch.mockResolvedValue(jsonResponse({ message: "Bad Request" }, 400));

    await expect(fetchSearchResults("")).rejects.toThrow("/api/search?q= の取得に失敗しました（400）");
  });
});
