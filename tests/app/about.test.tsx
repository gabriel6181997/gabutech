import { render, screen } from "@testing-library/react";
import AboutPage from "src/app/about/page";
import { getAbout } from "src/libs/microcms";
import type { AboutType } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/microcms", () => {
  return { getAbout: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});
vi.mock("next/image", () => {
  return import("../helpers/mocks/nextImage");
});

const ABOUT = {
  thumbnail: { url: "https://images.example.com/about.png", width: 1200, height: 900 },
  shortdescription: "<p>はじめまして。</p>",
  history: [
    { fieldId: "history", year: "1997", month: "6", title: "誕生", description: "香港で生まれる。" },
    { fieldId: "history", year: "現在", month: "", title: "勉強中", description: "プログラミングを勉強中。" },
  ],
  skill: "<ul><li>TypeScript</li></ul>",
  conclusion: "<p>よろしくお願いします。</p>",
} as AboutType;

/** サーバーコンポーネント（async 関数）を呼び、返ってきた画面を描画する */
const renderAboutPage = async () => {
  render(await AboutPage());
};

afterEach(() => {
  vi.resetAllMocks();
});

describe("About ページ", () => {
  it("見出しと、microCMS の自己紹介・スキル・最後の言葉を表示する", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    expect(screen.getByRole("heading", { level: 1, name: "About" })).toBeInTheDocument();
    expect(screen.getByText("はじめまして。")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "スキル" })).toBeInTheDocument();
    expect(screen.getByText("TypeScript")).toBeInTheDocument();
    expect(screen.getByText("よろしくお願いします。")).toBeInTheDocument();
  });

  it("サムネイルは、幅 400 で元の縦横比を保つ", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    // 元の画像は 1200×900 なので、幅 400 なら高さ 300
    const thumbnail = screen.getByRole("img", { name: "About" });
    expect(thumbnail).toHaveAttribute("src", "https://images.example.com/about.png");
    expect(thumbnail).toHaveAttribute("width", "400");
    expect(thumbnail).toHaveAttribute("height", "300");
  });

  it("経歴を「年.月」の形で並べる", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    expect(screen.getByText("1997.6")).toBeInTheDocument();
    expect(screen.getByText("誕生")).toBeInTheDocument();
    expect(screen.getByText("香港で生まれる。")).toBeInTheDocument();
  });

  it.each([
    ["空文字のとき", ""],
    ["ないとき", undefined],
  ])("月が%sは、年だけを表示し「.」を付けない", async (_, month) => {
    vi.mocked(getAbout).mockResolvedValue({
      ...ABOUT,
      history: [{ fieldId: "history", year: "2020", month, title: "Web制作をスタート", description: "" }],
    });

    await renderAboutPage();

    expect(screen.getByText("2020")).toBeInTheDocument();
    expect(screen.queryByText("2020.")).not.toBeInTheDocument();
  });

  it("「現在」の経歴には、年のあとに「.」を付けない", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    expect(screen.getByText("現在")).toBeInTheDocument();
    expect(screen.queryByText("現在.")).not.toBeInTheDocument();
  });
});
