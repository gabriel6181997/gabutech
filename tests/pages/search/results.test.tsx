import { act, render, screen } from "@testing-library/react";
import { useRouter } from "next/router";
import { fetchSearchResults } from "src/libs/apiClient";
import ResultsPage from "src/pages/search/results";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../../helpers/posts";

vi.mock("next/router", () => {
  return { useRouter: vi.fn() };
});
vi.mock("src/libs/apiClient", () => {
  return { fetchSearchResults: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

const mockedFetchSearchResults = vi.mocked(fetchSearchResults);

const mockRouter = (router: { isReady: boolean; query: Record<string, string | string[]> }) => {
  vi.mocked(useRouter).mockReturnValue(router as unknown as ReturnType<typeof useRouter>);
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("検索結果のページ", () => {
  it("キーワードで検索し、ブログと作品をそれぞれのページへのリンクとして表示する", async () => {
    mockRouter({ isReady: true, query: { keyword: "TypeScript" } });
    mockedFetchSearchResults.mockResolvedValue([createPost("a"), createPost("b", { isProduct: true })]);

    render(<ResultsPage />);

    expect(screen.getByRole("heading", { level: 1, name: "TypeScriptの検索結果" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
    expect(mockedFetchSearchResults).toHaveBeenCalledWith("TypeScript");
  });

  it("結果が届くまでは、結果も「見つからない」も表示しない", () => {
    mockRouter({ isReady: true, query: { keyword: "TypeScript" } });
    mockedFetchSearchResults.mockReturnValue(new Promise(() => {}));

    render(<ResultsPage />);

    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryByText("該当記事は見つかりませんでした！")).not.toBeInTheDocument();
  });

  it("結果が0件なら「見つからない」と表示する", async () => {
    mockRouter({ isReady: true, query: { keyword: "存在しない" } });
    mockedFetchSearchResults.mockResolvedValue([]);

    render(<ResultsPage />);

    expect(await screen.findByText("該当記事は見つかりませんでした！")).toBeInTheDocument();
  });

  it("ルーターの準備ができるまでは検索しない", () => {
    mockRouter({ isReady: false, query: {} });

    render(<ResultsPage />);

    expect(mockedFetchSearchResults).not.toHaveBeenCalled();
  });

  it("キーワードがなければ検索しない", () => {
    mockRouter({ isReady: true, query: {} });

    render(<ResultsPage />);

    expect(mockedFetchSearchResults).not.toHaveBeenCalled();
  });

  it("キーワードを変えたあとに前の検索の結果が届いても、表示しない", async () => {
    const first = Promise.withResolvers<Awaited<ReturnType<typeof fetchSearchResults>>>();
    mockedFetchSearchResults.mockImplementation((keyword) => {
      return keyword === "React" ? first.promise : Promise.resolve([createPost("next")]);
    });

    mockRouter({ isReady: true, query: { keyword: "React" } });
    const { rerender } = render(<ResultsPage />);

    mockRouter({ isReady: true, query: { keyword: "Next.js" } });
    rerender(<ResultsPage />);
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
    mockRouter({ isReady: true, query: { keyword: "TypeScript" } });
    mockedFetchSearchResults.mockRejectedValue(error);

    render(<ResultsPage />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("記事の情報を取得できませんでした！", error);
    });
    consoleError.mockRestore();
  });
});
