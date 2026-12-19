import { render, screen } from "@testing-library/react";
import NotFound from "src/app/not-found";
import { describe, expect, it, vi } from "vitest";

vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});

describe("404 ページ", () => {
  it("見つからないことを伝える見出しとメッセージを表示する", () => {
    render(<NotFound />);

    expect(screen.getByRole("heading", { level: 1, name: "404 - Page Not Found" })).toBeInTheDocument();
    expect(screen.getByText("お探しのページは見つかりませんでした。")).toBeInTheDocument();
  });
});
