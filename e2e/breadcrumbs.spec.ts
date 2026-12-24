import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/navigation/breadcrumbs");
});

for (const theme of ["light", "dark"] as const) {
  test(`the hidden crumbs open from three dots and stay on the screen, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    const dots = page.locator('[data-example="Collapsed"]').getByRole("button", { name: "More pages" });
    await dots.click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expectAccessible(page, '[role="menu"]');
    await expectFits(page);
    // a hidden crumb is a real link
    await page.getByRole("menuitem", { name: "Stores" }).click();
    await expect(page).toHaveURL(/#\/layout\/breadcrumbs$/);
  });
}

test("the dots button is 44 px on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const dots = page.locator('[data-example="Collapsed"]').getByRole("button", { name: "More pages" });
  const box = (await dots.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});
