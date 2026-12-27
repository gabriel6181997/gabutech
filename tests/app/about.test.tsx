import { render, screen, within } from "@testing-library/react";
import AboutPage from "src/app/about/page";
import { CAREER_CHAPTERS } from "src/components/about/careerChapters";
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

  it("microCMS の HTML に危険なものがあれば、消して表示する", async () => {
    const createDangerousHtml = (text: string) => {
      return `<p>${text}<img src="x" onerror="alert(1)"></p>`;
    };
    vi.mocked(getAbout).mockResolvedValue({
      ...ABOUT,
      shortdescription: createDangerousHtml("自己紹介"),
      skill: createDangerousHtml("使える技術"),
      conclusion: createDangerousHtml("結び"),
    });

    await renderAboutPage();

    for (const text of ["自己紹介", "使える技術", "結び"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    expect(document.querySelector("[onerror]")).toBeNull();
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

  it("経歴は microCMS ではなくコードのデータから、章ごとに並べる", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    const chapterHeadings = screen.getAllByRole("heading", { level: 3 });
    expect(
      chapterHeadings.map((heading) => {
        return heading.textContent;
      }),
    ).toEqual(
      CAREER_CHAPTERS.map((chapter) => {
        return chapter.title;
      }),
    );
    const eventCount = CAREER_CHAPTERS.reduce((count, chapter) => {
      return count + chapter.events.length;
    }, 0);
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(eventCount);
  });

  it("経歴に日付・分類・タイトル・説明を表示し、期間は終わりの年月も出す", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    const item = screen.getByRole("heading", { level: 4, name: "早稲田大学 商学部へ交換留学" }).closest("li");
    expect(item).not.toBeNull();
    const scope = within(item as HTMLElement);
    expect(scope.getByText("2017.9")).toBeInTheDocument();
    expect(scope.getByText("– 2018.8")).toBeInTheDocument();
    expect(scope.getByText("学び")).toBeInTheDocument();
    expect(scope.getByText(/組織行動論や貿易慣習論/)).toBeInTheDocument();
  });

  it("最後の経歴は「NOW」として「いま」の分類で表示する", async () => {
    vi.mocked(getAbout).mockResolvedValue(ABOUT);

    await renderAboutPage();

    const items = screen.getAllByRole("heading", { level: 4 });
    const lastItem = within(items[items.length - 1].closest("li") as HTMLElement);
    expect(lastItem.getByText("NOW")).toBeInTheDocument();
    expect(lastItem.getByText("いま")).toBeInTheDocument();
  });
});
