import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/overlays/confirm-dialog");
});

test("a press outside does not answer; Escape means no", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Delete receipt" });
  await trigger.click();
  const question = page.getByRole("alertdialog", { name: "Delete this receipt?" });
  await expect(question.getByRole("button", { name: "Keep it" })).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(question).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(question).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("it stays open and keeps focus while it works, then closes", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Delete receipt" });
  await trigger.click();
  const question = page.getByRole("alertdialog");
  await question.getByRole("button", { name: "Delete" }).press("Enter");
  await expect(question.getByRole("button", { name: "Delete" })).toHaveAttribute("aria-busy", "true");
  await page.keyboard.press("Escape");
  await expect(question).toBeVisible();
  await expect(question.getByRole("button", { name: "Delete" })).toBeFocused();
  await expect(question).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("asked from a menu, focus returns to the button of the menu", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Actions for the category Groceries" });
  await trigger.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Rename" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  const question = page.getByRole("alertdialog", { name: "Delete Groceries?" });
  await expect(question.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(question).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const theme of ["light", "dark"] as const) {
  test(`a failure is accessible on a phone, ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Delete store" }).click();
    const question = page.getByRole("alertdialog");
    await question.getByRole("button", { name: "Delete" }).click();
    await expect(question.getByRole("alert")).toContainText("was not deleted");
    await expectAccessible(page, '[role="alertdialog"]');
    await expectFits(page);
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`the main button can be read when no app colour is set, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/e2e/fixtures/overlays.html");
    await page.evaluate(() => document.documentElement.removeAttribute("data-app"));
    await page.getByRole("button", { name: "Ask" }).click();
    const button = page.getByRole("alertdialog").getByRole("button", { name: "Send" });
    const [ink, paper] = scheme === "dark" ? ["rgb(255, 255, 255)", "rgb(14, 14, 14)"] : ["rgb(14, 14, 14)", "rgb(255, 255, 255)"];
    await expect(button).toHaveCSS("background-color", ink);
    await expect(button).toHaveCSS("color", paper);
  });
}
