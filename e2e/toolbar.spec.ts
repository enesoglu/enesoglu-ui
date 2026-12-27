import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/navigation/toolbar");
});

test("what does not fit moves into the menu behind the three dots", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const row = page.locator('[data-example="Narrow"]');
  await expect(row.getByRole("button", { name: "More actions" })).toBeVisible();
  // the row keeps the actions that fit
  expect(await row.getByRole("button", { name: "Edit" }).isVisible()).toBe(true);
  expect(await row.getByRole("button", { name: "Delete" }).isVisible()).toBe(false);
  await row.getByRole("button", { name: "More actions" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expectAccessible(page, '[role="menu"]');
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(menu).toBeHidden();
});

test("the overflow is measured again when the row grows and shrinks", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  const row = page.locator('[data-example="Default"]');
  await expect(row.getByRole("button", { name: "Delete" })).toBeVisible();
  await expect(row.getByRole("button", { name: "More" })).toBeHidden();
  await page.setViewportSize({ width: 500, height: 900 });
  await expect(row.getByRole("button", { name: "More" })).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(row.getByRole("button", { name: "More" })).toBeHidden();
  await expect(row.getByRole("button", { name: "Delete" })).toBeVisible();
  await expectFits(page);
});

test("the arrow keys walk the row with one tab stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const row = page.locator('[data-example="OffAndDestructive"]');
  const check = row.getByRole("button", { name: "Check" });
  await check.focus();
  await expect(check).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(row.getByRole("button", { name: "Copy total" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  // the action that is off is stepped over
  await expect(row.getByRole("button", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(row.getByRole("button", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(check).toBeFocused();
});

test("the row stays whole on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const row = page.locator('[data-example="Default"]');
  await expect(row.getByRole("button", { name: "More" })).toBeVisible();
  await expectFits(page);
  await expectAccessible(page);
});

test("a toolbar in a tab that was hidden still moves what does not fit into its menu", async ({ page }) => {
  await page.goto("/e2e/fixtures/toolbar.html");
  await page.getByRole("tab", { name: "Actions" }).click();
  const row = page.getByRole("toolbar", { name: "In a tab" });
  await expect(row.getByRole("button", { name: "More" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Edit" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Delete" })).toBeHidden();
});

test("the menu stays open while the app renders with new items, and picks the newest one", async ({ page }) => {
  await page.goto("/e2e/fixtures/toolbar.html");
  const ticks = page.getByRole("status", { name: "Ticks" });
  await page.getByRole("toolbar", { name: "Busy" }).getByRole("button", { name: "More" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  const opened = Number(await ticks.textContent());
  await expect.poll(async () => Number(await ticks.textContent())).toBeGreaterThan(opened + 3);
  await expect(menu).toBeVisible();
  await menu.getByRole("menuitem", { name: "Delete" }).click();
  const picked = await page.getByRole("status", { name: "Picked" }).textContent();
  expect(Number(picked!.replace("Delete at ", ""))).toBeGreaterThan(opened + 3);
});

test("the keys of the open menu do not walk the row behind it", async ({ page }) => {
  await page.goto("/e2e/fixtures/toolbar.html");
  await page.getByRole("toolbar", { name: "Busy" }).getByRole("button", { name: "More" }).focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
  await page.keyboard.press("End");
  await expect(menu.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(menu.getByRole("menuitem", { name: "Delete" })).toBeFocused();
  await page.keyboard.press("Home");
  await expect(menu.getByRole("menuitem").first()).toBeFocused();
});
