import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/fixtures/overlays.html");
});

/** Nothing covers the element: a press in its middle reaches it. */
const onTop = (page: Page, name: string) =>
  page
    .getByRole("button", { name, exact: true })
    .evaluate((element) => {
      const box = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    });

test("a menu inside a dialog closes alone, then the dialog", async ({ page }) => {
  const opener = page.getByRole("button", { name: "Open dialog" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Dialog" });
  const menuButton = dialog.getByRole("button", { name: "Menu" });
  await menuButton.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Pick" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await page.getByRole("menuitem", { name: "Pick" }).click();
  await expect(page.getByText("Pick", { exact: true })).toHaveCount(1);
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

for (const [name, thing] of [
  ["Drawer", "row"],
  ["Popover", "note"],
] as const) {
  test(`a confirm dialog stands above a ${name.toLowerCase()} and gives focus back step by step`, async ({ page }) => {
    const opener = page.getByRole("button", { name: `Open ${name.toLowerCase()}` });
    await opener.click();
    const under = page.getByRole("dialog", { name });
    await expect(under).toBeVisible();
    const ask = under.getByRole("button", { name: `Delete ${thing}` });
    await ask.click();
    const question = page.getByRole("alertdialog", { name: `Delete ${thing}?` });
    await expect(question.getByRole("button", { name: "Keep" })).toBeFocused();
    await expect.poll(() => onTop(page, "Keep")).toBe(true);
    // what is under it cannot be pressed
    const below = await page.getByRole("button", { name: `Delete ${thing}`, includeHidden: true }).evaluate((element) => {
      const box = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(box.x + 4, box.y + box.height / 2));
    });
    expect(below).toBe(false);

    await page.keyboard.press("Escape");
    await expect(question).toBeHidden();
    await expect(under).toBeVisible();
    await expect(ask).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(under).toBeHidden();
    await expect(opener).toBeFocused();
  });
}

test("the page behind a drawer does not scroll", async ({ page }) => {
  await page.getByRole("button", { name: "Open drawer" }).click();
  await expect(page.getByRole("dialog", { name: "Drawer" })).toBeVisible();
  await page.mouse.move(200, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("a toast above an open dialog can be used and leaves the dialog open", async ({ page }) => {
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = page.getByRole("dialog", { name: "Dialog" });
  await dialog.getByRole("button", { name: "Save" }).click();
  const message = page.getByRole("dialog", { name: "Saved" });
  await expect(message).toBeVisible(); // so it is not hidden from screen readers either
  await message.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Undone")).toHaveCount(1);
  await expect(message).toBeHidden();
  await expect(dialog).toBeVisible();
});
