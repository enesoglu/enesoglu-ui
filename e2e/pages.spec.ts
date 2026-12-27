import { globSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

const routes = globSync("src/docs/*/*.tsx")
  .map((path) => path.replaceAll("\\", "/").slice("src/docs/".length, -".tsx".length))
  .sort();

for (const route of ["", ...routes]) {
  test(`page ${route || "overview"}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(String(error)));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/#/${route}`);
    await expect(page.locator("main h1")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    for (const theme of ["light", "dark"]) {
      await test.step(theme, async () => {
        await page.evaluate((value) => void (document.documentElement.dataset.theme = value), theme);
        await expectFits(page);
        await expectAccessible(page);
      });
    }
    await expect(page.getByText("This example failed")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
