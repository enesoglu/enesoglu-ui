import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/drawer");
});

test("it keeps focus inside, closes with Escape or a press outside and returns focus", async ({ page }) => {
  const trigger = page.locator('[data-example="Default"]').getByRole("button", { name: "Filter" });
  await trigger.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Filter" });
  await expect(drawer).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(drawer.getByRole("button", { name: "Reset" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(drawer).toBeVisible();
  await page.mouse.click(100, 400);
  await expect(drawer).toBeHidden();
});

test("the arrow keys scroll long content under a title that stays", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.getByRole("button", { name: "Show items" }).press("Enter");
  const drawer = page.getByRole("dialog", { name: "Example Market" });
  await expect(drawer).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => drawer.evaluate((element) => element.scrollTop)).toBeGreaterThan(100);
  await expect(drawer.getByRole("heading")).toBeInViewport();
});

for (const theme of ["light", "dark"] as const) {
  test(`open, it is accessible and fits a phone, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    for (const name of ["Filter", "Show items", "Read the terms"]) {
      await page.locator("[data-example]").getByRole("button", { name, exact: true }).click();
      const drawer = page.getByRole("dialog", { name: { Filter: "Filter", "Show items": "Example Market" }[name] ?? "Terms" });
      await expect(drawer).toBeVisible();
      await expectAccessible(page, '[role="dialog"]');
      await expectFits(page);
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    }
  });
}

test("a swipe to its edge closes it", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto("/#/overlays/drawer");
  await page.locator('[data-example="Default"]').getByRole("button", { name: "Filter" }).tap();
  const drawer = page.getByRole("dialog", { name: "Filter" });
  await expect(drawer).toBeVisible();
  await page.waitForTimeout(400);
  const touch = await context.newCDPSession(page);
  const at = (x: number) => [{ x, y: 600 }];
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(100) });
  for (let x = 120; x <= 340; x += 20) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(x) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(drawer).toBeHidden();
  await context.close();
});
