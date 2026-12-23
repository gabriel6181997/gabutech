import { fireEvent, render, screen } from "@testing-library/react";
import { ScrollToTopButton } from "src/components/layouts/ScrollToTopButton";
import { afterEach, describe, expect, it, vi } from "vitest";

const scrollWindowTo = (y: number) => {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  fireEvent.scroll(window);
};

describe("ScrollToTopButton", () => {
  afterEach(() => {
    scrollWindowTo(0);
    vi.restoreAllMocks();
  });

  it("ページの先頭にいるときは、ボタンを隠す", () => {
    render(<ScrollToTopButton />);

    // 隠しているあいだは、キーボードや読み上げでも選べないようにする
    expect(screen.queryByRole("button", { name: "ページの先頭へ戻る" })).not.toBeInTheDocument();
  });

  it("下にスクロールすると、ボタンを表示する", () => {
    render(<ScrollToTopButton />);

    scrollWindowTo(301);

    expect(screen.getByRole("button", { name: "ページの先頭へ戻る" })).toBeInTheDocument();
  });

  it("先頭近くまで戻ると、ボタンをまた隠す", () => {
    render(<ScrollToTopButton />);

    scrollWindowTo(500);
    scrollWindowTo(100);

    expect(screen.queryByRole("button", { name: "ページの先頭へ戻る" })).not.toBeInTheDocument();
  });

  it("押すと、ページの先頭までなめらかにスクロールする", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(<ScrollToTopButton />);

    scrollWindowTo(500);
    fireEvent.click(screen.getByRole("button", { name: "ページの先頭へ戻る" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });
});
