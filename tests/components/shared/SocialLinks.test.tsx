import { render, screen } from "@testing-library/react";
import { SocialLinks } from "src/components/shared/SocialLinks";
import { describe, expect, it } from "vitest";

const DEFAULT_GITHUB_URL = "https://github.com/gabriel6181997";
const DEFAULT_LINKEDIN_URL = "https://www.linkedin.com/in/gabriel6181997/";

describe("SocialLinks", () => {
  it("渡された URL へのリンクを表示する", () => {
    render(
      <SocialLinks
        githubUrl="https://github.com/example"
        linkedInUrl="https://www.linkedin.com/in/example/"
        iconClassName="h-6 w-6"
      />,
    );

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/example");
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/example/",
    );
  });

  it("URL が渡されないときは、予備の URL を使う", () => {
    render(<SocialLinks iconClassName="h-6 w-6" />);

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", DEFAULT_GITHUB_URL);
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", DEFAULT_LINKEDIN_URL);
  });

  it("URL が空文字のときも、予備の URL を使う", () => {
    render(<SocialLinks githubUrl="" linkedInUrl="" iconClassName="h-6 w-6" />);

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", DEFAULT_GITHUB_URL);
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", DEFAULT_LINKEDIN_URL);
  });

  it("並びとアイコンに、渡されたクラスを付ける", () => {
    render(<SocialLinks className="justify-center" iconClassName="h-6 w-6" />);

    expect(screen.getByRole("list")).toHaveClass("flex", "gap-4", "justify-center");
    expect(screen.getByRole("link", { name: "GitHub" }).querySelector("svg")).toHaveClass("h-6", "w-6");
  });
});
