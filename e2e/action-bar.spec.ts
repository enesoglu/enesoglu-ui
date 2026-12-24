import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test("it sticks to the bottom of a phone and leaves the last row free", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/#/overlays/action-bar");
  const example = page.locator('[data-example="Default"]');
  const bar = example.getByRole("toolbar", { name: "1 selected" });
  const bottom = async () => {
    const box = (await bar.boundingBox())!;
    return box.y + box.height;
  };
  await example.getByText("Corner Bakery").evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect.poll(bottom).toBeGreaterThan(470);
  expect(await bottom()).toBeLessThanOrEqual(500);

  await bar.evaluate((element) => window.scrollBy(0, element.parentElement!.getBoundingClientRect().bottom - 480));
  const last = (await example.getByRole("listitem").last().boundingBox())!;
  expect((await bar.boundingBox())!.y).toBeGreaterThanOrEqual(last.y + last.height);
});

test("Escape in the bar goes back to the row it came from", async ({ page }) => {
  await page.goto("/#/overlays/action-bar");
  const example = page.locator('[data-example="Default"]');
  const last = example.getByRole("checkbox", { name: "Hardware and Garden" });
  await last.focus();
  await page.keyboard.press("Space");
  await expect(example.getByRole("toolbar", { name: "2 selected" })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(example.getByRole("button", { name: "Move" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(example.getByRole("toolbar")).toHaveCount(0);
  await expect(last).toBeFocused();
});

test("Escape closes the menu of the bar and leaves the choice", async ({ page }) => {
  await page.goto("/#/overlays/action-bar");
  const example = page.locator('[data-example="ManyActions"]');
  const more = example.getByRole("button", { name: "More" });
  await more.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Export" })).toBeFocused();
  await expectAccessible(page, '[role="menu"]');
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(more).toBeFocused();
  await expect(example.getByRole("toolbar")).toBeVisible();
});

test("it passes under the header when its list scrolls away", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.goto("/#/overlays/action-bar");
  const bar = page.locator('[data-example="ManyActions"]').getByRole("toolbar");
  await bar.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 10));
  const box = (await bar.boundingBox())!;
  const covered = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest("header") !== null,
    [box.x + 30, box.y + 20],
  );
  expect(covered).toBe(true);
});
