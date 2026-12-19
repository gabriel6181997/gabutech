import { render, screen } from "@testing-library/react";
import { TagCard } from "src/components/layouts/sidebar/TagCard";
import { fetchTags } from "src/libs/apiClient";
import type { Tags } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/apiClient", () => {
  return { fetchTags: vi.fn() };
});

const mockedFetchTags = vi.mocked(fetchTags);

const createTags = (tagNames: string[]) => {
  return {
    contents: tagNames.map((tagName, i) => {
      return { id: `tag-${i}`, tagName };
    }),
    limit: 10,
    offset: 0,
    totalCount: tagNames.length,
  } as Tags;
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("TagCard", () => {
  it("取得したタグを、タグごとの一覧ページへのリンクとして並べる", async () => {
    mockedFetchTags.mockResolvedValue(createTags(["TypeScript", "AI"]));

    render(<TagCard />);

    expect(await screen.findByRole("link", { name: "TypeScript" })).toHaveAttribute("href", "/tag/TypeScript");
    expect(screen.getByRole("link", { name: "AI" })).toHaveAttribute("href", "/tag/AI");
  });

  it("日本語のタグは、エンコードしてリンクにする", async () => {
    mockedFetchTags.mockResolvedValue(createTags(["大学院"]));

    render(<TagCard />);

    expect(await screen.findByRole("link", { name: "大学院" })).toHaveAttribute(
      "href",
      "/tag/%E5%A4%A7%E5%AD%A6%E9%99%A2",
    );
  });

  it("タグ名に / や # が入っていても、リンクが壊れないようにエンコードする", async () => {
    mockedFetchTags.mockResolvedValue(createTags(["CI/CD", "C#"]));

    render(<TagCard />);

    expect(await screen.findByRole("link", { name: "CI/CD" })).toHaveAttribute("href", "/tag/CI%2FCD");
    expect(screen.getByRole("link", { name: "C#" })).toHaveAttribute("href", "/tag/C%23");
  });

  it("取得するまでは、見出しだけを表示する", () => {
    mockedFetchTags.mockReturnValue(new Promise(() => {}));

    render(<TagCard />);

    expect(screen.getByRole("heading", { name: "タグ" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("取得に失敗しても、見出しは表示したままエラーをログに出す", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("/api/tags の取得に失敗しました（500）");
    mockedFetchTags.mockRejectedValue(error);

    render(<TagCard />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("タグのデータを取得できませんでした！", error);
    });
    expect(screen.getByRole("heading", { name: "タグ" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    consoleError.mockRestore();
  });
});
