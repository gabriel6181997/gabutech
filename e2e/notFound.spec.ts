import { expect, test } from "@playwright/test";

test.describe("存在しないページ", () => {
  for (const path of [
    "/blog/page/0",
    "/blog/page/abc",
    "/blog/page/999",
    "/product/page/999",
    "/blog/this-post-does-not-exist",
    "/product/this-post-does-not-exist",
    // microCMS の別の API を指す URL
    "/blog/..%2Ftags",
    "/product/..%2Ftags",
    "/tag/this-tag-does-not-exist",
    "/no-such-page",
  ]) {
    test(`${path} は 404 になる`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(404);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText("404 - Page Not Found");
    });
  }

  test("一覧の1ページ目は表示できる", async ({ page }) => {
    const response = await page.goto("/blog/page/1");

    expect(response?.status()).toBe(200);
  });
});
