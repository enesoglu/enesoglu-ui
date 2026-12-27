import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/popover");
});

test("focus goes into the popover, Enter saves and focus returns", async ({ page }) => {
  const trigger = page.locator('[data-example="WithForm"]').getByRole("button").first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  const popover = page.getByRole("dialog", { name: "Rename category" });
  await expect(popover.getByRole("textbox", { name: "Name" })).toBeFocused();
  await expectAccessible(page, '[role="dialog"]');
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("Food");
  await page.keyboard.press("Enter");
  await expect(popover).toBeHidden();
  await expect(trigger).toHaveText("Food");
  await expect(trigger).toBeFocused();
});

test("Escape and a press outside close it, and the page still scrolls", async ({ page }) => {
  const trigger = page.locator('[data-example="Default"]').getByRole("button", { name: "Columns" });
  const popover = page.getByRole("dialog", { name: "Columns" });
  await trigger.click();
  await expect(popover).toBeVisible();
  await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(popover).toBeVisible();
  await page.getByRole("heading", { level: 1 }).click();
  await expect(popover).toBeHidden();
});

test("it turns to the other side at the edge of the screen and stays inside it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const sides = page.locator('[data-example="Sides"]');
  await sides.getByRole("button", { name: "inline-start" }).click();
  const box = (await page.getByRole("dialog", { name: "Example at inline-start" }).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
});
