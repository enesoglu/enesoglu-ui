import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/command-menu");
  await expect(page).toHaveTitle("Command menu | enesoglu-ui");
});

test("Ctrl K opens it from a field, Escape closes it at once and focus returns there", async ({ page }) => {
  const field = page.getByRole("searchbox");
  await field.focus();
  await page.keyboard.press("ControlOrMeta+k");
  const input = page.getByRole("combobox", { name: "Search and commands" });
  await expect(input).toBeFocused();
  await page.keyboard.type("sto");
  await expect(page.getByRole("option")).toHaveText(["Stores"]);
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden();
  await expect(field).toBeFocused();
});

test("the arrows walk what was found while focus stays in the field; Enter does it", async ({ page }) => {
  await page.locator('[data-example="Default"]').getByRole("button", { name: "Search" }).click();
  const input = page.getByRole("combobox", { name: "Search and commands" });
  await expect(page.getByRole("option", { name: "Add receipt" })).toHaveAttribute("data-highlighted");
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Export as CSV" })).toHaveAttribute("data-highlighted");
  await expect(input).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toBeHidden();
  await expect(page.getByText("Picked: Export as CSV")).toBeVisible();
});

test("Enter follows a link", async ({ page }) => {
  // the page has to be there before its key can be heard
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Command menu");
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.getByRole("combobox", { name: "Search and commands" })).toBeFocused();
  await page.keyboard.type("popover");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Popover");
});

for (const theme of ["light", "dark"] as const) {
  test(`it is accessible and fits a phone, with results, empty and loading, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.locator('[data-example="Default"]').getByRole("button", { name: "Search" }).click();
    await expect(page.getByRole("option", { name: "Add receipt" })).toBeVisible();
    await expectAccessible(page, '[role="dialog"]');
    await expectFits(page);
    await page.keyboard.type("zzz");
    await expect(page.getByRole("dialog").getByText("Nothing found.")).toBeVisible();
    await expectAccessible(page, '[role="dialog"]');
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Find a receipt" }).click();
    // the field has to hold focus before the letters go in, or they are lost with the opening
    await expect(page.getByRole("combobox", { name: "Search receipts" })).toBeFocused();
    await page.keyboard.type("bakery");
    await expect(page.getByRole("dialog").getByText("Searching").last()).toBeVisible();
    await expectAccessible(page, '[role="dialog"]');
    await expect(page.getByRole("option")).toHaveCount(1);
  });
}
