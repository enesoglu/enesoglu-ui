import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/tooltip");
});

test("the tooltip shows on hover and on keyboard focus, and Escape hides it", async ({ page }) => {
  const example = page.locator('[data-example="Default"]');
  const words = page.getByText("Ctrl Z", { exact: true });
  await example.getByRole("button", { name: "Undo" }).hover();
  await expect(words).toBeVisible();
  // the neighbour shows at once
  await example.getByRole("button", { name: "Redo" }).hover();
  await expect(page.getByText("Ctrl Y", { exact: true })).toBeVisible({ timeout: 300 });
  await expect(words).toBeHidden();
  await page.mouse.move(0, 0);

  await page.getByRole("button", { name: "Copy Install command" }).focus();
  await page.keyboard.press("Tab");
  await expect(example.getByRole("button", { name: "Undo" })).toBeFocused();
  await expect(words).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(words).toBeHidden();
});

test("the info tip opens by tap, is read out, and closes by a tap outside", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto("/#/overlays/tooltip");
  await page.getByRole("button", { name: "About tax" }).tap();
  const tip = page.getByRole("dialog", { name: "About tax" });
  await expect(tip).toContainText("20% is assumed");
  await expectAccessible(page, '[role="dialog"]');
  await page.getByRole("heading", { level: 1 }).tap();
  await expect(tip).toBeHidden();
  await context.close();
});

test("the info tip opens with Enter and gives focus back", async ({ page }) => {
  const button = page.getByRole("button", { name: "About tax" });
  await button.press("Enter");
  await expect(page.getByRole("dialog", { name: "About tax" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button).toBeFocused();
});

test("the theme dot says what it does on hover", async ({ page }) => {
  await page.goto("/#/brand/theme-dot");
  const words = page.getByText("Toggle dark theme, small", { exact: true });
  await expect(words).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle dark theme, small" }).hover();
  await expect(words).toBeVisible();
  await expectAccessible(page);
});
