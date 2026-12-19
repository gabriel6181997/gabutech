// プライバシーポリシーと免責事項のページ（同じ作りなので、まとめて確かめる）
import { render, screen } from "@testing-library/react";
import DisclaimerPage from "src/app/disclaimer/page";
import PrivacyPage from "src/app/privacy/page";
import { getDisclaimer, getPrivacy } from "src/libs/microcms";
import type { PrivacyType } from "src/types/types";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("src/libs/microcms", () => {
  return { getPrivacy: vi.fn(), getDisclaimer: vi.fn() };
});
vi.mock("src/components/layouts/Layout", () => {
  return import("../helpers/mocks/Layout");
});

const CONTENT = {
  content: "<h2>第1条</h2><p>本文です。</p><pre><code>const a = 1;</code></pre>",
} as PrivacyType;

afterEach(() => {
  vi.resetAllMocks();
});

describe.each([
  { name: "プライバシーポリシー", page: PrivacyPage, fetcher: getPrivacy },
  { name: "免責事項", page: DisclaimerPage, fetcher: getDisclaimer },
])("$name のページ", ({ name, page, fetcher }) => {
  it("見出しと、microCMS の本文を表示する", async () => {
    vi.mocked(fetcher).mockResolvedValue(CONTENT);

    render(await page());

    expect(screen.getByRole("heading", { level: 1, name })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "第1条" })).toBeInTheDocument();
    expect(screen.getByText("本文です。")).toBeInTheDocument();
  });

  it("本文に表示用のクラスを付ける", async () => {
    vi.mocked(fetcher).mockResolvedValue(CONTENT);

    render(await page());

    expect(screen.getByRole("heading", { level: 2, name: "第1条" })).toHaveClass("border-l-4");
    expect(screen.getByText("本文です。")).toHaveClass("mb-4");
    expect(screen.getByRole("article").querySelector("pre")).toHaveClass("hljs");
  });
});
