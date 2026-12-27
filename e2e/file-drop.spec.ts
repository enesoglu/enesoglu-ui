import { expect, test } from "@playwright/test";

const file = (name: string, mimeType = "image/png") => ({ name, mimeType, buffer: Buffer.from("x") });

test.beforeEach(async ({ page }) => {
  await page.goto("/#/forms/file-drop");
});

test("the browser's own input holds what the list shows, so a form sends it", async ({ page }) => {
  const input = page.getByLabel("Receipts", { exact: true });
  const held = () => input.evaluate((element: HTMLInputElement) => [...element.files!].map((one) => one.name));
  await input.setInputFiles(file("a.png"));
  await input.setInputFiles([file("b.png"), file("c.txt", "text/plain")]);
  await expect(page.getByRole("list", { name: "Chosen files" }).first().getByRole("listitem")).toHaveCount(2);
  expect(await held()).toEqual(["a.png", "b.png"]);
  await page.getByRole("button", { name: "Remove a.png" }).click();
  await expect.poll(held).toEqual(["b.png"]);
});

test("the dot grows while files hang over it, and the drop is taken", async ({ page }) => {
  const input = page.getByLabel("Logo");
  const dot = page.locator('[data-example="OneFile"] .bg-accent');
  await expect(dot).toHaveCSS("scale", "0");
  const files = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["x"], "logo.svg", { type: "image/svg+xml" }));
    return data;
  });
  await input.dispatchEvent("dragenter", { dataTransfer: files });
  await expect(dot).toHaveCSS("scale", "1");
  await input.dispatchEvent("drop", { dataTransfer: files });
  await expect(dot).toHaveCSS("scale", "0");
  await expect(page.getByText("logo.svg", { exact: true })).toBeVisible();
});
