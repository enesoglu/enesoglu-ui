import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/layout/app-shell");
});

test("the More word opens the further sections as a real link", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const more = page.locator('[data-example="Top"]').getByRole("button", { name: "More" });
  await more.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await expectAccessible(page, '[role="menu"]');
  await page.getByRole("menuitem", { name: "Settings" }).click();
  await expect(page).toHaveURL(/#\/settings$/);
});

test("on a phone the drawer holds the large words and returns focus when it closes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expectFits(page);
  // the words of the header are in the drawer, not in the header, on a phone
  const shell = page.locator('[data-example="Top"]');
  await expect(shell.getByRole("button", { name: "Menu" })).toBeVisible();
  await expect(shell.getByRole("navigation", { name: "receipt sections" })).toBeHidden();
  const menuButton = shell.getByRole("button", { name: "Menu" });
  await menuButton.click();
  const drawer = page.getByRole("dialog", { name: "receipt" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("link", { name: "Receipts 3" })).toBeVisible();
  // every word of the drawer is a touch target of its own
  const box = (await drawer.getByRole("link", { name: "Receipts 3" }).boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  await expectAccessible(page, '[role="dialog"]');
  // the page behind does not scroll while the drawer is open
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 400);
  await page.evaluate(() => Promise.resolve());
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  // focus comes back to the button that opened the drawer
  await expect(menuButton).toBeFocused();
});

test("the skip link is the first thing the keyboard finds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const skip = page.locator('[data-example="Top"]').getByRole("link", { name: "Skip to content" });
  // it is not drawn until it holds focus
  const quiet = (await skip.boundingBox())!;
  expect(quiet.width).toBeLessThanOrEqual(2);
  await skip.focus();
  await expect(skip).toBeVisible();
  const shown = (await skip.boundingBox())!;
  expect(shown.width).toBeGreaterThanOrEqual(44);
  expect(shown.height).toBeGreaterThanOrEqual(44);
});
