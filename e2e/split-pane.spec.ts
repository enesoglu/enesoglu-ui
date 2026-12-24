import { expect, test } from "@playwright/test";
import { expectAccessible, expectFits } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/layout/split-pane");
});

test("the line is dragged with the pointer and the size is reported", async ({ page }) => {
  const example = page.locator('[data-example="Default"]');
  const line = example.getByRole("separator", { name: "Code size" });
  await expect(line).toHaveAttribute("aria-valuenow", "60");
  const box = (await example.locator("div.relative").first().boundingBox())!;
  const grip = (await line.boundingBox())!;
  const startX = grip.x + grip.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(startX, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, y, { steps: 5 });
  await page.mouse.up();
  await expect(line).toHaveAttribute("aria-valuenow", "20");
});

test("the line grows to 2 px ink when pointed at or focused", async ({ page }) => {
  const line = page.locator('[data-example="Default"]').getByRole("separator", { name: "Code size" });
  const drawn = line.locator("span");
  const rest = (await drawn.boundingBox())!;
  expect(rest.width).toBe(1);
  await line.hover();
  const hover = (await drawn.boundingBox())!;
  expect(hover.width).toBe(2);
  await line.focus();
  const focus = (await drawn.boundingBox())!;
  expect(focus.width).toBe(2);
});

test("the keyboard moves the line, and Enter folds the first pane away and back", async ({ page }) => {
  const line = page.locator('[data-example="Folded"]').getByRole("separator", { name: "List size" });
  await line.focus();
  await page.keyboard.press("ArrowRight");
  await expect(line).toHaveAttribute("aria-valuenow", "32");
  await page.keyboard.press("End");
  await expect(line).toHaveAttribute("aria-valuenow", "100");
  await page.keyboard.press("Enter");
  await expect(line).toHaveAttribute("aria-valuenow", "0");
  await expect(page.locator('[data-example="Folded"]').getByRole("region", { name: "List" })).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(line).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator('[data-example="Folded"]').getByRole("region", { name: "List" })).toBeVisible();
});

test("on a phone the panes become tabs", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const example = page.locator('[data-example="Default"]');
  await expect(example.getByRole("tablist", { name: "Code and Print" })).toBeVisible();
  await expect(example.getByRole("tab", { name: "Code" })).toBeVisible();
  await expect(example.getByRole("tabpanel", { name: "Code" })).toBeVisible();
  await example.getByRole("tab", { name: "Print" }).click();
  await expect(example.getByRole("tabpanel", { name: "Print" })).toBeVisible();
  await expectFits(page);
  await expectAccessible(page);
});
