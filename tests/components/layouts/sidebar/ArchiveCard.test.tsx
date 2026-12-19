import { render, screen } from "@testing-library/react";
import { ArchiveCard } from "src/components/layouts/sidebar/ArchiveCard";
import { fetchPostDates } from "src/libs/apiClient";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/apiClient", () => {
  return { fetchPostDates: vi.fn() };
});

const mockedFetchPostDates = vi.mocked(fetchPostDates);

const createDates = (publishedAts: string[]) => {
  return publishedAts.map((publishedAt, i) => {
    return { id: `post-${i}`, publishedAt };
  });
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("ArchiveCard", () => {
  it("記事を公開した月を、その月のアーカイブへのリンクとして並べる", async () => {
    mockedFetchPostDates.mockResolvedValue(createDates(["2026-12-10T03:00:00.000Z", "2022-03-01T03:00:00.000Z"]));

    render(<ArchiveCard />);

    expect(await screen.findByRole("link", { name: "> 2026-12" })).toHaveAttribute(
      "href",
      "/archive?publishedAt=2026-12",
    );
    expect(screen.getByRole("link", { name: "> 2022-03" })).toHaveAttribute("href", "/archive?publishedAt=2022-03");
  });

  it("同じ月の記事は1つにまとめる", async () => {
    mockedFetchPostDates.mockResolvedValue(
      createDates(["2026-12-01T03:00:00.000Z", "2026-12-20T03:00:00.000Z", "2026-11-05T03:00:00.000Z"]),
    );

    render(<ArchiveCard />);

    await screen.findByRole("link", { name: "> 2026-12" });
    expect(
      screen.getAllByRole("link").map((link) => {
        return link.textContent;
      }),
    ).toEqual(["> 2026-12", "> 2026-11"]);
  });

  it("月は日本時間で数える", async () => {
    // UTC 2025年12月31日 20:00 = 日本時間 2026年1月1日 5:00
    mockedFetchPostDates.mockResolvedValue(createDates(["2025-12-31T20:00:00.000Z"]));

    render(<ArchiveCard />);

    expect(await screen.findByRole("link", { name: "> 2026-01" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "> 2025-12" })).not.toBeInTheDocument();
  });

  it("取得に失敗しても、見出しは表示したままエラーをログに出す", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("/api/post-dates の取得に失敗しました（500）");
    mockedFetchPostDates.mockRejectedValue(error);

    render(<ArchiveCard />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("記事の情報を取得できませんでした！", error);
    });
    expect(screen.getByRole("heading", { name: "アーカイブ" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    consoleError.mockRestore();
  });
});
