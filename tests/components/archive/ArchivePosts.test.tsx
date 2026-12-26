import { act, render, screen } from "@testing-library/react";
import { useSearchParams } from "next/navigation";
import { ArchivePosts } from "src/components/archive/ArchivePosts";
import { fetchPostsByMonth } from "src/libs/apiClient";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createPost } from "../../helpers/posts";

vi.mock("next/navigation", () => {
  return { useSearchParams: vi.fn() };
});
vi.mock("src/libs/apiClient", () => {
  return { fetchPostsByMonth: vi.fn() };
});
vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

const mockedFetchPostsByMonth = vi.mocked(fetchPostsByMonth);

/** URL の "?" 以降の値を決める */
const mockQuery = (query: Record<string, string>) => {
  vi.mocked(useSearchParams).mockReturnValue(new URLSearchParams(query) as ReturnType<typeof useSearchParams>);
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("ArchivePosts", () => {
  it("指定した月の記事を取得し、ブログと作品をそれぞれのページへのリンクとして表示する", async () => {
    mockQuery({ publishedAt: "2026-01" });
    mockedFetchPostsByMonth.mockResolvedValue([createPost("a"), createPost("b", { isProduct: true })]);

    render(<ArchivePosts />);

    expect(screen.getByRole("heading", { level: 1, name: "2026-01" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /記事 a/ })).toHaveAttribute("href", "/blog/a");
    expect(screen.getByRole("link", { name: /記事 b/ })).toHaveAttribute("href", "/product/b");
    expect(mockedFetchPostsByMonth).toHaveBeenCalledWith("2026-01");
  });

  it("記事が届くまでは、記事を表示しない", () => {
    mockQuery({ publishedAt: "2026-01" });
    mockedFetchPostsByMonth.mockReturnValue(new Promise(() => {}));

    render(<ArchivePosts />);

    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("月の指定がなければ取得しない", () => {
    mockQuery({});

    render(<ArchivePosts />);

    expect(mockedFetchPostsByMonth).not.toHaveBeenCalled();
  });

  it("月を変えたあとに前の月の記事が届いても、表示しない", async () => {
    const first = Promise.withResolvers<Awaited<ReturnType<typeof fetchPostsByMonth>>>();
    mockedFetchPostsByMonth.mockImplementation((month) => {
      return month === "2026-01" ? first.promise : Promise.resolve([createPost("feb")]);
    });

    mockQuery({ publishedAt: "2026-01" });
    const { rerender } = render(<ArchivePosts />);

    mockQuery({ publishedAt: "2026-02" });
    rerender(<ArchivePosts />);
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
    mockQuery({ publishedAt: "2026-01" });
    mockedFetchPostsByMonth.mockRejectedValue(error);

    render(<ArchivePosts />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("記事の情報を取得できませんでした！", error);
    });
    consoleError.mockRestore();
  });
});
