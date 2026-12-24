import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/menu");
});

for (const theme of ["light", "dark"] as const) {
  test(`the open menu is accessible with every row highlighted, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.locator('[data-example="Default"]').getByRole("button").first().press("Enter");
    const rows = page.getByRole("menuitem");
    await expect(rows.first()).toBeFocused();
    for (let index = 0; index < (await rows.count()); index++) {
      await expect(rows.nth(index)).toBeFocused();
      await expectAccessible(page, '[role="menu"]');
      await page.keyboard.press("ArrowDown");
    }
  });
}

test("Escape closes one level at a time and returns to the button", async ({ page }) => {
  const trigger = page.locator('[data-example="WithSubmenu"]').getByRole("button", { name: "More" });
  await trigger.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Print" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "PDF" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: "PDF" })).toBeHidden();
  await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("on a phone the submenu stays on the screen and rows are 44 px", async ({ page }) => {
  // sizes are those at rest, not halfway through the opening
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-example="WithSubmenu"]').getByRole("button", { name: "More" }).click();
  await page.getByRole("menuitem", { name: "Export" }).click();
  await expect(page.getByRole("menuitem", { name: "PDF" })).toBeVisible();
  await expectFits(page);
  for (const menu of await page.getByRole("menu").all()) {
    const box = (await menu.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  }
});

test("a press outside closes the menu without pressing what is under it", async ({ page }) => {
  const trigger = page.locator('[data-example="ChoicesAndSettings"]').getByRole("button", { name: "View" });
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
  const overview = (await page.getByRole("link", { name: "Overview" }).boundingBox())!;
  await page.mouse.click(overview.x + 10, overview.y + 10);
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page).toHaveURL(/menu$/);
});
