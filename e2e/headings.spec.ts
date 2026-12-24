import { expect, test } from "@playwright/test";

// スクリーンリーダーなどでページの内容がわかるように、どのページも h1 はページの見出しの1つだけにする
test.describe("ページの見出し（h1）", () => {
  for (const { path, heading } of [
    { path: "/", heading: "ガブリエル" },
    { path: "/about", heading: "About" },
    { path: "/blog", heading: "Blog" },
    { path: "/product", heading: "Product" },
    { path: "/tag", heading: "タグ一覧" },
    { path: "/privacy", heading: "プライバシーポリシー" },
    { path: "/disclaimer", heading: "免責事項" },
    { path: "/no-such-page", heading: "404 - Page Not Found" },
  ]) {
    test(`${path} の h1 は「${heading}」の1つだけ`, async ({ page }) => {
      await page.goto(path);

      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(heading);
    });
  }

  test("記事のページの h1 は、記事のタイトルの1つだけ", async ({ page }) => {
    await page.goto("/blog");
    const firstCard = page.getByRole("main").getByRole("listitem").first();
    const title = await firstCard.getByRole("heading", { level: 3 }).innerText();
    await firstCard.getByRole("link").click();
    await expect(page).toHaveURL(/\/blog\/[^/]+$/);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(title);
  });
});
