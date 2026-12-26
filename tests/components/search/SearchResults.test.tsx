import { act, render, screen } from "@testing-library/react";
import { useSearchParams } from "next/navigation";
import { SearchResults } from "src/components/search/SearchResults";
import { fetchSearchResults } from "src/libs/apiClient";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../../helpers/posts";

vi.mock("next/navigation", () => {
  return { useSearchParams: vi.fn() };
});
vi.mock("src/libs/apiClient", () => {
  return { fetchSearchResults: vi.fn() };
});
vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

const mockedFetchSearchResults = vi.mocked(fetchSearchResults);

/** URL の "?" 以降の値を決める */
const mockQuery = (query: Record<string, string>) => {
  vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams(query) as ReturnType<typeof useSearchParams>);
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("SearchResults", () => {
  it("キーワードで検索し、ブログと作品をそれぞれのページへのリンクとして表示する", async () => {
    mockQuery({ keyword: "TypeScript" });
    mockedFetchSearchResults.mockResolvedValue([createPost("a"), createPost("b", { isProduct: true })]);

    render(<SearchResults />);

    expect(screen.getByRole("heading", { level: 1, name: "TypeScriptの検索結果" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
    expect(mockedFetchSearchResults).toHaveBeenCalledWith("TypeScript");
  });

  it("結果が届くまでは、結果も「見つからない」も表示しない", () => {
    mockQuery({ keyword: "TypeScript" });
    mockedFetchSearchResults.mockReturnValue(new Promise(() => {}));

    render(<SearchResults />);

    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByText("該当記事は見つかりませんでした！")).not.toBeInTheDocument();
  });

  it("結果が0件なら「見つからない」と表示する", async () => {
    mockQuery({ keyword: "存在しない" });
    mockedFetchSearchResults.mockResolvedValue([]);

    render(<SearchResults />);

    expect(await screen.findByText("該当記事は見つかりませんでした！")).toBeInTheDocument();
  });

  it("キーワードがなければ検索しない", () => {
    mockQuery({});

    render(<SearchResults />);

    expect(mockedFetchSearchResults).not.toHaveBeenCalled();
  });

  it("キーワードを変えたあとに前の検索の結果が届いても、表示しない", async () => {
    const first = Promise.withResolvers<Awaited<ReturnType<typeof fetchSearchResults>>>();
    mockedFetchSearchResults.mockImplementation((keyword) => {
      return keyword === "React" ? first.promise : Promise.resolve([createPost("next")]);
    });

    mockQuery({ keyword: "React" });
    const { rerender } = render(<SearchResults />);

    mockQuery({ keyword: "Next.js" });
    rerender(<SearchResults />);
    expect(await screen.findByRole("link", { name: /記事 next/ })).toBeInTheDocument();

    // 遅れて「React」の結果を届け、画面の更新が終わるまで待つ
    await act(async () => {
      first.resolve([createPost("react")]);
      await first.promise;
    });

    expect(screen.queryByRole("link", { name: /記事 react/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /記事 next/ })).toBeInTheDocument();
  });

  it("取得に失敗したら、エラーをログに出す", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("/api/search の取得に失敗しました（500）");
    mockQuery({ keyword: "TypeScript" });
    mockedFetchSearchResults.mockRejectedValue(error);

    render(<SearchResults />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("記事の情報を取得できませんでした！", error);
    });
    consoleError.mockRestore();
  });
});
