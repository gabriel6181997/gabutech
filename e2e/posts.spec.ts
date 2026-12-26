import { expect, test } from "@playwright/test";

// 「2026年1月1日」の形
const JAPANESE_DATE = /^\d{4}年\d{1,2}月\d{1,2}日$/;

for (const { name, listPath } of [
  { name: "ブログ", listPath: "/blog" },
  { name: "作品", listPath: "/product" },
]) {
  test.describe(`${name}の一覧と詳細`, () => {
    test("一覧の記事カードから、その記事のページに移動できる", async ({ page }) => {
      await page.goto(listPath);

      const firstCard = page.getByRole("main").getByRole("listitem").first();
      const title = await firstCard.getByRole("heading", { level: 3 }).innerText();
      await firstCard.getByRole("link").click();

      await expect(page).toHaveURL(new RegExp(`^.*${listPath}/[^/]+$`));
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(title);
    });

    test("一覧と詳細の日付が「YYYY年M月D日」の形で表示される", async ({ page }) => {
      await page.goto(listPath);
      const firstCard = page.getByRole("main").getByRole("listitem").first();
      // 公開日と更新日
      await expect(firstCard.getByText(JAPANESE_DATE)).toHaveCount(2);
      const cardDates = await firstCard.getByText(JAPANESE_DATE).allInnerTexts();

      await firstCard.getByRole("link").click();
      await expect(page).toHaveURL(new RegExp(`^.*${listPath}/[^/]+$`));

      // 詳細では、公開日と更新日が同じ日なら公開日だけを表示する
      await expect(page.getByRole("main").getByText(JAPANESE_DATE)).toHaveText([...new Set(cardDates)]);
    });

    test("目次の各項目が、本文の見出しへのリンクになっている", async ({ page }) => {
      // 目次は記事によってあったりなかったりするので、一覧の1ページ目の記事をすべて開いて確かめる
      await page.goto(listPath);
      const hrefs = await page
        .getByRole("main")
        .getByRole("listitem")
        .getByRole("link")
        .evaluateAll((links) => {
          return links.map((link) => {
            return link.getAttribute("href")!;
          });
        });

      let checkedCount = 0;
      for (const href of hrefs) {
        await page.goto(href);
        if ((await page.getByRole("heading", { name: "目次" }).count()) === 0) {
          continue;
        }

        const tocLinks = page.getByRole("main").locator('ul a[href^="#"]');
        expect(await tocLinks.count()).toBeGreaterThan(0);
        for (const link of await tocLinks.all()) {
          const id = decodeURIComponent((await link.getAttribute("href"))!.slice(1));
          // 目次の文字と、本文の同じ id の見出しの文字が一致する
          await expect(page.getByRole("article").locator(`h2[id="${id}"]`)).toHaveText(await link.innerText());
        }
        checkedCount++;
      }

      test.skip(checkedCount === 0, "目次のある記事がない");
    });
  });
}
