import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { SearchBox } from "src/components/layouts/sidebar/SearchBox";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// SearchBox が使う useSearch フックの動きも、ここでまとめて確かめる
vi.mock("next/navigation", () => {
  return { useRouter: vi.fn() };
});

const push = vi.fn();

beforeEach(() => {
  vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>);
});

afterEach(() => {
  vi.resetAllMocks();
});

describe("SearchBox", () => {
  it("入力した文字を検索欄に表示する", async () => {
    const user = userEvent.setup();
    render(<SearchBox />);

    await user.type(screen.getByPlaceholderText("検索"), "Next.js");

    expect(screen.getByPlaceholderText("検索")).toHaveValue("Next.js");
  });

  it("キーワードを入れて送信すると、検索結果のページに移動する", async () => {
    const user = userEvent.setup();
    render(<SearchBox />);

    await user.type(screen.getByPlaceholderText("検索"), "TypeScript{Enter}");

    expect(push).toHaveBeenCalledWith("/search/results?keyword=TypeScript");
  });

  it("キーワードの & や日本語は、エンコードして渡す", async () => {
    const user = userEvent.setup();
    render(<SearchBox />);

    await user.type(screen.getByPlaceholderText("検索"), "React & 入門");
    await user.click(screen.getByRole("button"));

    expect(push).toHaveBeenCalledWith("/search/results?keyword=React+%26+%E5%85%A5%E9%96%80");
  });

  it("キーワードが空のまま送信すると、注意を出して移動しない", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    const user = userEvent.setup();
    render(<SearchBox />);

    await user.click(screen.getByRole("button"));

    expect(alert).toHaveBeenCalledWith("キーワードを入力してください！");
    expect(push).not.toHaveBeenCalled();
    alert.mockRestore();
  });
});
