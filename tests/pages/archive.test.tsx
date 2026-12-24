import { act, render, screen } from "@testing-library/react";
import { useRouter } from "next/router";
import { fetchPostsByMonth } from "src/libs/apiClient";
import Archive from "src/pages/archive";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../helpers/posts";

vi.mock("next/router", () => {
  return { useRouter: vi.fn() };
});
vi.mock("src/libs/apiClient", () => {
  return { fetchPostsByMonth: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../helpers/mocks/nextImage");
});

const mockedFetchPostsByMonth = vi.mocked(fetchPostsByMonth);

const mockRouter = (router: { isReady: boolean; query: Record<string, string | string[]> }) => {
  vi.mocked(useRouter).mockReturnValue(router as unknown as ReturnType<typeof useRouter>);
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("アーカイブのページ", () => {
  it("指定した月の記事を取得し、ブログと作品をそれぞれのページへのリンクとして表示する", async () => {
    mockRouter({ isReady: true, query: { publishedAt: "2026-01" } });
    mockedFetchPostsByMonth.mockResolvedValue([createPost("a"), createPost("b", { isProduct: true })]);

    render(<Archive />);

    expect(screen.getByRole("heading", { level: 1, name: "2026-01" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
    expect(mockedFetchPostsByMonth).toHaveBeenCalledWith("2026-01");
  });

  it("記事が届くまでは、記事を表示しない", () => {
    mockRouter({ isReady: true, query: { publishedAt: "2026-01" } });
    mockedFetchPostsByMonth.mockReturnValue(new Promise(() => {}));

    render(<Archive />);

    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("ルーターの準備ができるまでは取得しない", () => {
    mockRouter({ isReady: false, query: {} });

    render(<Archive />);

    expect(mockedFetchPostsByMonth).not.toHaveBeenCalled();
  });

  it("月の指定がなければ取得しない", () => {
    mockRouter({ isReady: true, query: {} });

    render(<Archive />);

    expect(mockedFetchPostsByMonth).not.toHaveBeenCalled();
  });

  it("月を変えたあとに前の月の記事が届いても、表示しない", async () => {
    const first = Promise.withResolvers<Awaited<ReturnType<typeof fetchPostsByMonth>>>();
    mockedFetchPostsByMonth.mockImplementation((month) => {
      return month === "2026-01" ? first.promise : Promise.resolve([createPost("feb")]);
    });

    mockRouter({ isReady: true, query: { publishedAt: "2026-01" } });
    const { rerender } = render(<Archive />);

    mockRouter({ isReady: true, query: { publishedAt: "2026-02" } });
    rerender(<Archive />);
    expect(await screen.findByRole("link", { name: /記事 feb/ })).toBeInTheDocument();

    // 遅れて1月の記事を届け、画面の更新が終わるまで待つ
    await act(async () => {
      first.resolve([createPost("jan")]);
      await first.promise;
    });

    expect(screen.queryByRole("link", { name: /記事 jan/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /記事 feb/ })).toBeInTheDocument();
  });

  it("取得に失敗したら、エラーをログに出す", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("/api/posts-by-month の取得に失敗しました（500）");
    mockRouter({ isReady: true, query: { publishedAt: "2026-01" } });
    mockedFetchPostsByMonth.mockRejectedValue(error);

    render(<Archive />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("記事の情報を取得できませんでした！", error);
    });
    consoleError.mockRestore();
  });
});
