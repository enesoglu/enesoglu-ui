import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

for (const [width, scheme] of [
  [360, "light"],
  [390, "dark"],
  [1440, "light"],
] as const) {
  test(`the open calendar is accessible, fits and works by keyboard at ${width}, ${scheme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/#/forms/date-picker");
    const field = page.getByRole("textbox", { name: "Date of the receipt" });
    await field.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("button", { name: /^Thursday,? 24 December 2026/ })).toBeFocused();
    await expectAccessible(page, '[role="dialog"]');
    await expectFits(page);
    const popup = (await page.getByRole("dialog").boundingBox())!;
    expect(popup.x).toBeGreaterThanOrEqual(0);
    expect(popup.x + popup.width).toBeLessThanOrEqual(width);
    // a month of six rows and one of five are equally high
    await page.keyboard.press("PageDown");
    await expect(page.getByRole("grid", { name: "January 2027" })).toBeVisible();
    expect((await page.getByRole("dialog").boundingBox())!.height).toBe(popup.height);
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(field).toHaveValue("24/01/2027");
  });
}
