import { expect, test } from "@playwright/test";

const SITE_URL = "https://gabutech.vercel.app";

test.describe("検索エンジン向けの設定", () => {
  test("robots.txt がクロールを許可し、サイトマップの場所を示す", async ({ request }) => {
    const response = await request.get("/robots.txt");

    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain("Allow: /");
    expect(body).not.toContain("Disallow");
    expect(body).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("sitemap.xml に載っているページは、すべて表示できる", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("xml");

    const urls = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
      return match[1];
    });
    expect(urls).toContain(`${SITE_URL}/`);
    expect(
      urls.some((url) => {
        return url.startsWith(`${SITE_URL}/blog/`);
      }),
    ).toBe(true);
    for (const url of urls) {
      expect((await request.get(new URL(url).pathname)).status(), url).toBe(200);
    }
  });

  // トップページは Pages Router、/about は App Router
  for (const path of ["/", "/about"]) {
    test(`${path} に Search Console の確認用タグが1つだけある`, async ({ page }) => {
      await page.goto(path);

      const meta = page.locator('head meta[name="google-site-verification"]');
      await expect(meta).toHaveCount(1);
      await expect(meta).toHaveAttribute("content", "iczCUDC6LnB0x4YYvBXrUerL95_C0oUhu3KxiNNut08");
    });
  }
});
