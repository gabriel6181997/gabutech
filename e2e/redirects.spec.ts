import { expect, test } from "@playwright/test";

// 作品ページの URL を /work から /product に変えたので、古いリンクが切れないことを確かめる
test.describe("古い作品ページの URL", () => {
  for (const [from, to] of [
    ["/work", "/product"],
    ["/work/page/1", "/product/page/1"],
  ]) {
    test(`${from} は ${to} へ恒久的に転送される`, async ({ page, request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()["location"]).toBe(to);

      await page.goto(from);
      await expect(page).toHaveURL(to);
    });
  }
});
