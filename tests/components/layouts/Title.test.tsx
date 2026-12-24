import { render, screen } from "@testing-library/react";
import { Title } from "src/components/layouts/Title";
import { describe, expect, it } from "vitest";

describe("Title", () => {
  it("bigTitle を付けると h1、付けないと h2 にする", () => {
    render(
      <>
        <Title variant="box" bigTitle>
          大見出し
        </Title>
        <Title variant="box">小見出し</Title>
      </>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("大見出し");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("小見出し");
  });

  it("下線つきの見出しは、下線の幅を文字の幅に合わせる", () => {
    // 幅を固定すると、文字が長くなったときに下線が途中で切れる（Work を Product に変えたときに起きた）
    render(<Title variant="underlined">Product</Title>);

    expect(screen.getByRole("heading")).toHaveClass("w-fit", "mx-auto", "border-b-4");
  });
});
