import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test("search finds a part and Enter opens it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search the parts" }).fill("close butt");
  await expect(page.getByRole("navigation", { name: "Parts" }).getByRole("link")).toHaveText(["Close button"]);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Close button");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("the app colour is kept and the phone view follows it and the theme", async ({ page }) => {
  await page.goto("/#/actions/button");
  await page.getByRole("button", { name: "cv", exact: true }).click();
  await page.getByRole("button", { name: "390" }).click();
  const phone = page.frameLocator("iframe");
  const add = phone.getByRole("button", { name: "Add receipt" });
  await expect(add).toHaveCSS("background-color", "rgb(128, 33, 255)");
  await expect(add).toHaveCSS("height", "60px");
  await page.getByRole("button", { name: "Toggle dark theme" }).click();
  await expect(phone.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-app", "cv");
});

test("on a phone the list of parts opens over the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Parts" }).click();
  await expectAccessible(page, 'nav[aria-label="Parts"]');
  await page.getByRole("link", { name: "Select", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Select");
  await expect(page.getByRole("navigation", { name: "Parts" })).toBeHidden();
});

test("a page has the install command and links to the parts it brings", async ({ page }) => {
  await page.goto("/#/actions/button");
  await expect(page.getByText("npx shadcn@latest add enesoglu/enesoglu-ui/button", { exact: true })).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Dot", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dot");
});
