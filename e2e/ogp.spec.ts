import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

/** <head> の meta タグの content を取り出す（同じタグが複数あるときは失敗させる） */
const getMeta = async (page: Page, attribute: "property" | "name", key: string) => {
  const meta = page.locator(`head meta[${attribute}="${key}"]`);
  await expect(meta).toHaveCount(1);
  return meta.getAttribute("content");
};

// Slack や X で URL を貼ったときに、記事ごとのカード（タイトルとサムネイル）が出るようにする
test.describe("OGP", () => {
  for (const { name, listPath } of [
    { name: "ブログ", listPath: "/blog" },
    { name: "作品", listPath: "/product" },
  ]) {
    test(`${name}の記事のページは、記事のタイトル・URL・サムネイルを OGP に使う`, async ({ page }) => {
      await page.goto(listPath);
      await page.getByRole("main").getByRole("listitem").first().getByRole("link").click();
      await expect(page).toHaveURL(new RegExp(`^.*${listPath}/[^/]+$`));

      const title = await page.getByRole("main").getByRole("heading", { level: 1 }).innerText();
      const path = new URL(page.url()).pathname;

      expect(await getMeta(page, "property", "og:title")).toBe(title);
      expect(await getMeta(page, "property", "og:type")).toBe("article");
      expect(await getMeta(page, "property", "og:url")).toBe(`https://gabutech.vercel.app${path}`);
      expect(await getMeta(page, "property", "og:description")).not.toBe("");
      expect(await getMeta(page, "property", "og:image")).toMatch(/^https:\/\/.+[?&]w=1200&h=630&fit=crop$/);
      expect(await getMeta(page, "name", "twitter:card")).toBe("summary_large_image");
      await expect(page).toHaveTitle(`${title} | Gabutech`);
    });
  }

  test("記事以外のページは、サイト共通の OGP を絶対 URL で出す", async ({ page }) => {
    await page.goto("/");

    expect(await getMeta(page, "property", "og:title")).toBe("Gabutech");
    expect(await getMeta(page, "property", "og:image")).toBe("https://gabutech.vercel.app/img/logo.png");
    expect(await getMeta(page, "name", "twitter:card")).toBe("summary");
    expect(await getMeta(page, "name", "twitter:site")).toBe("@gabu_ITengineer");
  });
});
