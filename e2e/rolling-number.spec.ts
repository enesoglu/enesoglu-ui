import { expect, test, type Page } from "@playwright/test";

const total = (page: Page) => page.locator('[data-example="Total"]');
const moving = (page: Page) =>
  total(page)
    .locator("number-flow-react")
    .evaluate((element) => element.shadowRoot!.getAnimations().length);

test("a changed total rolls and is read out", async ({ page }) => {
  await page.goto("/#/data/rolling-number");
  expect(await moving(page)).toBe(0);
  await total(page).getByRole("button", { name: "Add 482,25" }).click();
  await expect.poll(() => moving(page), { intervals: [20] }).toBeGreaterThan(0);
  await expect(total(page).getByRole("status")).toHaveText("₺1.766,75");
  await expect.poll(() => moving(page)).toBe(0);
});

test("with reduced motion it changes at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/data/rolling-number");
  await total(page).getByRole("button", { name: "Add 482,25" }).click();
  await expect(total(page).getByRole("status")).toHaveText("₺1.766,75");
  expect(await moving(page)).toBe(0);
});
