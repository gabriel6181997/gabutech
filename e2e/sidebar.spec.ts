import { expect, test } from "@playwright/test";

const JAPANESE_DATE = /^(\d{4})年(\d{1,2})月\d{1,2}日$/;

test.describe("サイドバーからの移動", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/blog");
  });

  test("タグから、そのタグの記事一覧に移動できる", async ({ page }) => {
    const sidebar = page.getByRole("complementary");
    const firstTag = sidebar.getByRole("heading", { name: "タグ" }).locator("..").getByRole("link").first();
    const tagName = await firstTag.innerText();

    await firstTag.click();

    await expect(page).toHaveURL(`/tag/${encodeURIComponent(tagName)}`);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(`${tagName}のタグ一覧`);
  });

  test("アーカイブの月から、その月（日本時間）に公開された記事の一覧に移動できる", async ({ page }) => {
    const sidebar = page.getByRole("complementary");
    const firstMonth = sidebar.getByRole("heading", { name: "アーカイブ" }).locator("..").getByRole("link").first();
    const month = (await firstMonth.innerText()).replace(/^>\s*/, "");

    await firstMonth.click();

    await expect(page).toHaveURL(`/archive?publishedAt=${month}`);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(month);

    // サイドバーに出ている月なので、記事が1件以上あり、どの記事の公開日もその月になっている
    const cards = page.getByRole("main").getByRole("listitem");
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      const publishedAt = await card.getByText(JAPANESE_DATE).first().innerText();
      const [, year, monthNumber] = publishedAt.match(JAPANESE_DATE)!;
      expect(`${year}-${monthNumber.padStart(2, "0")}`).toBe(month);
    }
  });

  test("検索ボックスから、キーワードを含む記事の検索結果に移動できる", async ({ page }) => {
    // 一覧にある記事のタイトルで検索すれば、必ずその記事が見つかる
    const title = await page.getByRole("main").getByRole("listitem").first().getByRole("heading").innerText();

    const searchBox = page.getByRole("complementary").getByPlaceholder("検索");
    await searchBox.fill(title);
    await searchBox.press("Enter");

    await expect(page).toHaveURL(`/search/results?${new URLSearchParams({ keyword: title })}`);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(`${title}の検索結果`);
    await expect(page.getByRole("main").getByRole("heading", { level: 3, name: title })).toBeVisible();
  });
});
