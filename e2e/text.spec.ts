import { expect, test } from "@playwright/test";

test("prose draws plain elements and leaves components alone", async ({ page }) => {
  await page.goto("/#/text/text");
  const article = page.locator('[data-example="Article"]');
  await expect(article.getByRole("heading", { name: "How prices are compared" })).toHaveCSS("font-size", "28px");
  await expect(article.getByRole("list").first()).toHaveCSS("list-style-type", "disc");

  const button = page.locator('[data-example="WithComponent"]').getByRole("button");
  await expect(button).toHaveCSS("height", "52px");
  await expect(button).toHaveCSS("font-size", "17px");
});

test("a link in prose is 44 px to press and does not push the lines apart", async ({ page }) => {
  await page.goto("/#/text/text");
  const paragraph = page.locator('[data-example="Article"] p').first();
  const link = paragraph.getByRole("link");
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
  const height = (await paragraph.boundingBox())!.height;
  expect(height % 28).toBe(0);
});
