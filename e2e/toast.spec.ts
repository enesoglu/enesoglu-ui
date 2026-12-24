import { expect, test, type Page } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

const press = (page: Page, example: string) =>
  page.locator(`[data-example="${example}"]`).getByRole("button").first().click();

test("a toast leaves after its time, and waits while it is hovered", async ({ page }) => {
  await page.clock.install();
  await page.goto("/#/overlays/toast");
  await press(page, "Default");
  const saved = page.getByRole("dialog", { name: "Receipt saved" });
  await expect(saved).toBeVisible();
  await page.clock.runFor(1000);
  await saved.hover();
  await page.clock.runFor(20_000);
  await expect(saved).toBeVisible();
  await page.mouse.move(10, 10);
  await page.clock.runFor(6000);
  await expect(saved).toBeHidden();
});

test("F6 goes to the messages and back; Escape closes the focused one", async ({ page }) => {
  await page.goto("/#/overlays/toast");
  const button = page.locator('[data-example="WithUndo"]').getByRole("button", { name: "Delete" });
  await button.press("Enter");
  await expect(page.getByRole("dialog", { name: "Receipt deleted" })).toBeVisible();
  await page.keyboard.press("F6");
  await expect(page.getByRole("region", { name: "Messages" })).toBeFocused();
  await page.keyboard.press("F6");
  await expect(button).toBeFocused();
  await page.keyboard.press("F6");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("dialog", { name: "Receipt deleted" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Undo", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Receipt deleted" })).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Receipt is back" })).toBeVisible();
});

for (const theme of ["light", "dark"] as const) {
  test(`stacked toasts do not cover each other and are accessible, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/#/overlays/toast");
    for (const example of ["WithError", "WithUndo", "Default"]) await press(page, example);
    const toasts = page.getByRole("region", { name: "Messages" }).getByRole("dialog");
    await expect(toasts).toHaveCount(3);
    await page.waitForTimeout(300);
    const boxes = (await Promise.all((await toasts.all()).map((item) => item.boundingBox()))).map((box) => box!);
    boxes.sort((a, b) => a.y - b.y);
    for (let index = 1; index < boxes.length; index++) {
      expect(boxes[index].y).toBeGreaterThanOrEqual(boxes[index - 1].y + boxes[index - 1].height);
    }
    await expectAccessible(page, '[role="region"][aria-label="Messages"]');
    await expectFits(page);
  });
}

test("with reduced motion a toast is simply there and simply gone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/overlays/toast");
  await press(page, "Default");
  const saved = page.getByRole("dialog", { name: "Receipt saved" });
  await expect(saved).toBeVisible();
  await expect(saved).toHaveCSS("transition-duration", "0s");
  await saved.getByRole("button", { name: "Close" }).click();
  await expect(saved).toHaveCount(0);
});
