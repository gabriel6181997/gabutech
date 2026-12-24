import { render, screen } from "@testing-library/react";
import { ProfileCard } from "src/components/layouts/sidebar/ProfileCard";
import { fetchProfileCard } from "src/libs/apiClient";
import type { ProfileCardType } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/apiClient", () => {
  return { fetchProfileCard: vi.fn() };
});
vi.mock("next/image", () => {
  return import("../../../helpers/mocks/nextImage");
});

const mockedFetchProfileCard = vi.mocked(fetchProfileCard);

const PROFILE = {
  profileimage: { url: "https://images.example.com/profile.png", width: 150, height: 150 },
  github: "https://github.com/example",
  title: "AI × ソフトウェアエンジニア",
  // eslint-disable-next-line @typescript-eslint/naming-convention
  LinkedIn: "https://www.linkedin.com/in/example/",
} as ProfileCardType;

afterEach(() => {
  vi.resetAllMocks();
});

describe("ProfileCard", () => {
  it("取得するまでは、代わりの画像と予備の SNS リンクを表示する", () => {
    mockedFetchProfileCard.mockReturnValue(new Promise(() => {}));

    render(<ProfileCard />);

    expect(screen.getByRole("img", { name: "profile" })).toHaveAttribute("src", "/img/selflogo.png");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/gabriel6181997");
  });

  it("取得したら、プロフィール画像と SNS のリンクに切り替える", async () => {
    mockedFetchProfileCard.mockResolvedValue(PROFILE);

    render(<ProfileCard />);

    await vi.waitFor(() => {
      expect(screen.getByRole("img", { name: "profile" })).toHaveAttribute(
        "src",
        "https://images.example.com/profile.png",
      );
    });
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example");
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/example/",
    );
  });

  it("名前を表示する", () => {
    mockedFetchProfileCard.mockReturnValue(new Promise(() => {}));

    render(<ProfileCard />);

    expect(screen.getByText("ガブリエル")).toBeInTheDocument();
  });

  it("肩書きは microCMS の title を表示する", async () => {
    mockedFetchProfileCard.mockResolvedValue(PROFILE);

    render(<ProfileCard />);

    expect(await screen.findByText("AI × ソフトウェアエンジニア")).toBeInTheDocument();
  });

  it("取得するまでは、肩書きを表示しない（コードに書いた古い肩書きを出さないため）", () => {
    mockedFetchProfileCard.mockReturnValue(new Promise(() => {}));

    render(<ProfileCard />);

    expect(screen.queryByText(/エンジニア/)).not.toBeInTheDocument();
  });

  it("「MORE」から About ページに移動できる", () => {
    mockedFetchProfileCard.mockReturnValue(new Promise(() => {}));

    render(<ProfileCard />);

    expect(screen.getByRole("link", { name: "MORE" })).toHaveAttribute("href", "/about");
  });

  it("取得に失敗しても、代わりの画像のまま表示し、エラーをログに出す", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const error = new Error("/api/profile-card の取得に失敗しました（500）");
    mockedFetchProfileCard.mockRejectedValue(error);

    render(<ProfileCard />);

    await vi.waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith("ブログ運営者の情報のデータを取得できませんでした！", error);
    });
    expect(screen.getByRole("img", { name: "profile" })).toHaveAttribute("src", "/img/selflogo.png");
    consoleError.mockRestore();
  });
});
