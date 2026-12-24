import { expect, test } from "@playwright/test";

test("the cross is there only when there is something to clear", async ({ page }) => {
  await page.goto("/#/forms/search-field");
  const example = page.locator('[data-example="Default"]');
  const cross = example.getByRole("button", { name: "Clear" });
  await expect(cross).toBeHidden();
  await example.getByRole("searchbox").fill("milk");
  await expect(cross).toBeVisible();
  await cross.click();
  await expect(cross).toBeHidden();
  await expect(example.getByRole("searchbox")).toBeFocused();
});
