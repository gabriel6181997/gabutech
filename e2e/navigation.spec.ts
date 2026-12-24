import { expect, test } from "@playwright/test";

test.describe("ヘッダーとフッターからの移動", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  for (const { name, path, heading } of [
    { name: "About", path: "/about", heading: "About" },
    { name: "Blog", path: "/blog", heading: "Blog" },
    { name: "Product", path: "/product", heading: "Product" },
  ]) {
    test(`ヘッダーの「${name}」から ${path} に移動できる`, async ({ page }) => {
      await page.getByRole("banner").getByRole("link", { name, exact: true }).click();

      await expect(page).toHaveURL(path);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(heading);
    });
  }

  for (const { name, path } of [
    { name: "プライバシーポリシー", path: "/privacy" },
    { name: "免責事項", path: "/disclaimer" },
  ]) {
    test(`フッターの「${name}」から ${path} に移動できる`, async ({ page }) => {
      await page.getByRole("contentinfo").getByRole("link", { name }).click();

      await expect(page).toHaveURL(path);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(page.getByRole("article")).not.toBeEmpty();
    });
  }

  test("ロゴからトップページに戻れる", async ({ page }) => {
    await page.goto("/about");

    await page.getByRole("banner").getByRole("link", { name: "Gabutech" }).click();

    await expect(page).toHaveURL("/");
  });
});
