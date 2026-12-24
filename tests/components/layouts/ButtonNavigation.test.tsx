import { render, screen } from "@testing-library/react";
import { ButtonNavigation } from "src/components/layouts/ButtonNavigation";
import { describe, expect, it } from "vitest";

describe("ButtonNavigation", () => {
  it("About・Blog・Product へのリンクを並べる", () => {
    render(<ButtonNavigation />);

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute("href", "/blog");
    expect(screen.getByRole("link", { name: "Product" })).toHaveAttribute("href", "/product");
  });

  it("ページの先頭へ戻るボタンも一緒に置く（スクロールするまでは隠れている）", () => {
    render(<ButtonNavigation />);

    // 隠れている要素は名前が空として扱われるので、role で探してから名前を確かめる
    expect(screen.getByRole("button", { hidden: true })).toHaveAttribute("aria-label", "ページの先頭へ戻る");
  });
});
