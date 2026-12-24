import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/forms/combobox");
  await page.evaluate(() => document.fonts.ready);
});

for (const width of [390, 1440]) {
  test(`the open list is accessible, fits and is as wide as its field at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const field = page.getByRole("combobox", { name: "City", exact: true });
    await field.click();
    await field.fill("iz");
    await expect(page.getByRole("option")).toHaveText(["İzmir"]);
    await expectAccessible(page, '[role="listbox"]');
    await expectFits(page);
    const popup = await page.locator("[role=presentation]:has(> [role=listbox])").last().boundingBox();
    const box = await field.locator("..").boundingBox();
    expect(Math.abs(popup!.width - box!.width)).toBeLessThanOrEqual(1);
  });
}

test("chips are walked and removed with the keyboard, and the box stays as high as one line", async ({ page }) => {
  const field = page.getByRole("combobox", { name: "Share with" });
  await field.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Delete");
  await expect(page.getByRole("button", { name: "Remove Ada Yılmaz" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Remove Ece Demir" })).toHaveCount(1);
  const box = page.locator('[data-example="Several"] [role=group]').first();
  expect((await box.boundingBox())!.height).toBe(52);
});
