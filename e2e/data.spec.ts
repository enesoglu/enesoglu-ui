import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test("a wide table scrolls by itself with the keyboard and keeps its first column", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/data/data-table");
  const box = page.getByRole("region", { name: "Products to sort out" });
  const name = box.getByRole("rowheader").first();
  const before = (await name.boundingBox())!.x;
  await box.focus();
  await page.keyboard.down("ArrowRight");
  await expect.poll(() => box.evaluate((element) => element.scrollLeft)).toBeGreaterThan(30);
  await page.keyboard.up("ArrowRight");
  // the checkboxes and the name move by the padding of the box at most
  expect(Math.abs((await name.boundingBox())!.x - before)).toBeLessThanOrEqual(24);
});

test("a press anywhere on a list row opens it, its action does not", async ({ page }) => {
  await page.goto("/#/data/list");
  const current = page.locator("[data-example=Current]");
  const row = current.getByRole("listitem").last();
  await row.scrollIntoViewIfNeeded();
  const box = (await row.boundingBox())!;
  await page.mouse.click(box.x + box.width - 40, box.y + 8);
  await expect(row.getByRole("button")).toHaveAttribute("aria-current", "true");

  const files = page.getByRole("list", { name: "Files" });
  await files.getByRole("button").first().click();
  await expect(files.getByRole("listitem")).toHaveCount(1);
  await expect(page).toHaveURL(/data\/list$/);
});

for (const width of [390, 1440]) {
  test(`charts are read by pointer and keyboard and stay accessible at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#/data/bar-chart");
    const example = page.locator("[data-example=Default]");
    const bars = example.getByRole("slider");
    const box = (await bars.boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.25, box.y + 100);
    await expect(bars).toHaveAttribute("aria-valuetext", "July 2026: ₺2,640");
    await expect(example.locator('[data-value="1"]')).toBeVisible();
    await expect(example.locator('[data-value="1"]')).toHaveCSS("font-weight", "700");
    await bars.focus();
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowLeft");
    await expect(bars).toHaveAttribute("aria-valuetext", "October 2026: ₺3,271");
    await expectAccessible(page, "[data-example=Default]");

    await page.goto("/#/data/line-chart");
    const lines = page.locator("[data-example=Compared]").getByRole("slider");
    await lines.focus();
    await page.keyboard.press("Home");
    await expect(lines).toHaveAttribute("aria-valuetext", /^1 Nov: This month ₺120/);
    await expectAccessible(page, "[data-example=Compared]");
  });
}

test("a setting row opens in place and its panel is not clipped when it stands", async ({ page }) => {
  await page.goto("/#/data/setting-row");
  const row = page.getByRole("button", { name: "Logo None" });
  await row.press("Enter");
  await expect(row).toHaveAttribute("aria-expanded", "true");
  const choose = page.getByRole("button", { name: "Choose a picture" });
  await expect(choose).toBeVisible();
  await expect(choose.locator("xpath=../..")).toHaveCSS("overflow-y", "visible");
  await expectAccessible(page);
});
