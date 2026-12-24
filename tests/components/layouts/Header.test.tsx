import { render, screen } from "@testing-library/react";
import { Header } from "src/components/layouts/Header";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => {
  return import("../../helpers/mocks/nextImage");
});

describe("Header", () => {
  it("ロゴは見出しにしない（ページの h1 は各ページに1つだけにする）", () => {
    render(<Header />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("ロゴからトップページに戻れる", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "Gabutech" })).toHaveAttribute("href", "/");
  });

  it("About・Blog・Product へのリンクを並べる", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Blog" })).toHaveAttribute("href", "/blog");
    expect(screen.getByRole("link", { name: "Product" })).toHaveAttribute("href", "/product");
  });
});
