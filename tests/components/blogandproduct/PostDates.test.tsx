import { render, screen } from "@testing-library/react";
import { PostDates } from "src/components/blogandproduct/PostDates";
import { describe, expect, it } from "vitest";

describe("PostDates", () => {
  it("公開日と更新日を、文字のラベル付きで日本時間で表示する", () => {
    render(<PostDates publishedAt="2025-12-31T20:00:00.000Z" revisedAt="2026-01-02T03:00:00.000Z" />);

    expect(screen.getByText("公開").nextElementSibling).toHaveTextContent("2026年1月1日");
    expect(screen.getByText("更新").nextElementSibling).toHaveTextContent("2026年1月2日");
  });

  it("日付を time 要素にし、元の日時を dateTime に入れる", () => {
    render(<PostDates publishedAt="2025-12-31T20:00:00.000Z" revisedAt="2026-01-02T03:00:00.000Z" />);

    const date = screen.getByText("2026年1月1日");
    expect(date.tagName).toBe("TIME");
    expect(date).toHaveAttribute("datetime", "2025-12-31T20:00:00.000Z");
  });

  it("公開日と更新日が日本時間で同じ日なら、公開日だけを表示する", () => {
    // UTC では日付が違うが、日本時間ではどちらも 2026年1月1日
    render(<PostDates publishedAt="2025-12-31T20:00:00.000Z" revisedAt="2026-01-01T03:00:00.000Z" />);

    expect(screen.getByText("公開")).toBeInTheDocument();
    expect(screen.queryByText("更新")).not.toBeInTheDocument();
    expect(screen.getAllByText("2026年1月1日")).toHaveLength(1);
  });
});
