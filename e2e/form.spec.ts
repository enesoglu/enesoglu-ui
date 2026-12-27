import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectAccessible } from "./checks";

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/fixtures/form.html");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
});

for (const scheme of ["light", "dark"] as const) {
  test(`axe finds no violations with error and disabled fields, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.reload();
    await expect(page.getByLabel("Wrong field")).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

test("the form asks for required fields, submits its values and resets", async ({ page }) => {
  const name = page.getByLabel("Name", { exact: true });
  const sent = page.getByRole("status", { name: "Sent" });
  const send = page.getByRole("button", { name: "Send" });

  await send.click();
  await expect(sent).toHaveText("");
  expect(await name.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);

  await name.fill("Ada");
  await send.click();
  // the required select is still empty
  await expect(sent).toHaveText("");

  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "Türkçe" }).click();
  await page.getByRole("checkbox", { name: /very long/ }).click();
  await page.getByRole("radio", { name: "Yearly" }).click();
  await page.getByRole("switch", { name: "News" }).click();
  await send.click();
  await expect(sent).toHaveText("name=Ada&note=Start&language=tr&terms=on&plan=year&news=on");

  await page.getByLabel("Note", { exact: true }).fill("Changed");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(name).toHaveValue("");
  await expect(page.getByLabel("Note", { exact: true })).toHaveValue("Start");

  await page.getByRole("button", { name: "Go to name" }).click();
  await expect(name).toBeFocused();
});

test("a busy button is not dimmed, keeps focus and does not submit", async ({ page }) => {
  await page.getByLabel("Name", { exact: true }).fill("Ada");
  await page.getByRole("combobox", { name: "Language" }).click();
  await page.getByRole("option", { name: "English" }).click();
  const busy = page.getByRole("button", { name: "Saving" });
  await busy.focus();
  await page.keyboard.press("Enter");
  await expect(busy).toBeFocused();
  await expect(busy).toHaveCSS("opacity", "1");
  await expect(page.getByRole("status", { name: "Sent" })).toHaveText("");
});

test("error and disabled states are drawn", async ({ page }) => {
  const error = "rgb(196, 18, 42)";
  const quiet = "rgb(107, 107, 107)";
  const faded = /^(oklab|color|rgba)\(.*0\.4\)$/;
  for (const field of [
    page.getByLabel("Wrong field"),
    page.getByLabel("Wrong note"),
    page.getByRole("combobox", { name: "Wrong choice" }),
  ]) {
    await expect(field).toHaveCSS("border-top-color", error);
    await expect(field).toHaveCSS("border-top-width", "3px");
  }
  for (const field of [
    page.getByLabel("Off field"),
    page.getByLabel("Off note"),
    page.getByRole("combobox", { name: "Off choice" }),
  ]) {
    // the words stay readable, only the box fades
    await expect(field).toHaveCSS("opacity", "1");
    await expect(field).toHaveCSS("color", quiet);
    await expect(field).toHaveCSS("border-top-color", faded);
    await expect(field).toHaveCSS("cursor", "not-allowed");
  }
  const password = page.getByLabel("Off password");
  await expect(password).toHaveCSS("color", quiet);
  await expect(password.locator("..")).toHaveCSS("opacity", "1");
  await expect(password.locator("..")).toHaveCSS("border-top-color", faded);
  await expect(page.getByText("Off box")).toHaveCSS("color", quiet);
  await expect(page.getByRole("checkbox", { name: "Off box" })).toHaveCSS("opacity", "0.4");
  await expect(page.getByRole("button", { name: "Off button" })).toHaveCSS("opacity", "0.4");
});

test("a read-only field has a thin line until it has focus", async ({ page }) => {
  const number = page.getByLabel("Fixed number");
  for (const [control, box] of [
    [page.getByLabel("Fixed field"), page.getByLabel("Fixed field")],
    [page.getByLabel("Fixed note"), page.getByLabel("Fixed note")],
    [page.getByRole("combobox", { name: "Fixed choice" }), page.getByRole("combobox", { name: "Fixed choice" })],
    [number, number.locator("..")],
  ]) {
    await expect(box).toHaveCSS("border-top-width", "1px");
    await expect(box).toHaveCSS("border-top-color", "rgb(217, 217, 217)");
    await expect(control).toHaveCSS("color", "rgb(14, 14, 14)");
    await control.focus();
    await expect(box).toHaveCSS("border-top-width", "3px");
    await expect(box).toHaveCSS("border-top-color", "rgb(14, 14, 14)");
  }
});

test("buttons answer the pointer, a busy one does not", async ({ page }) => {
  const colour = (name: string) =>
    page.getByRole("button", { name, exact: true }).evaluate((element) => getComputedStyle(element).backgroundColor);
  for (const name of ["Send", "Reset", "Go to name", "Delete", "Primary icon"]) {
    await page.mouse.move(0, 0);
    const rest = await colour(name);
    await page.getByRole("button", { name, exact: true }).hover();
    expect(await colour(name), name).not.toBe(rest);
    await expectAccessible(page);
  }
  await page.mouse.move(0, 0);
  const rest = await colour("Saving");
  await page.getByRole("button", { name: "Saving" }).hover();
  expect(await colour("Saving")).toBe(rest);
});

test("a field with an error shows a ring when it has focus", async ({ page }) => {
  // the box draws it: the control itself, or the shell around an input with something beside it
  const boxes = {
    text: page.getByLabel("Wrong field"),
    lines: page.getByLabel("Wrong note"),
    select: page.getByRole("combobox", { name: "Wrong choice" }),
    shell: page.getByLabel("Wrong password"),
  };
  for (const [name, control] of Object.entries(boxes)) {
    const box = name === "shell" ? control.locator("..") : control;
    await expect(box, name).toHaveCSS("border-top-color", "rgb(196, 18, 42)");
    await expect(box, name).toHaveCSS("outline-style", "none");
    await control.focus();
    await expect(box, name).toHaveCSS("outline-style", "solid");
    await expect(box, name).toHaveCSS("outline-width", "3px");
    await expect(box, name).toHaveCSS("outline-color", "rgb(14, 14, 14)");
    await expect(box, name).toHaveCSS("border-top-color", "rgb(196, 18, 42)");
  }
});

test("the primary icon button is square and shows its focus ring", async ({ page }) => {
  const button = page.getByRole("button", { name: "Primary icon" });
  expect(await button.boundingBox()).toMatchObject({ width: 52, height: 52 });
  await page.getByRole("checkbox", { name: "Bare box" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  await expect(button).toHaveCSS("outline-color", "rgb(14, 14, 14)");
});

test("long words wrap and a bare checkbox is 44 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  const bare = page.locator("label").filter({ has: page.getByRole("checkbox", { name: "Bare box" }) });
  expect(await bare.boundingBox()).toMatchObject({ width: 44, height: 44 });
});

test("the chosen select item is bold ink with the app dot", async ({ page }) => {
  const select = page.getByRole("combobox", { name: "Language" });
  await select.click();
  await page.getByRole("option", { name: "English" }).click();
  await select.click();
  const chosen = page.getByRole("option", { name: "English" });
  await expect(chosen).toHaveCSS("color", "rgb(14, 14, 14)");
  await expect(chosen).toHaveCSS("font-weight", "800");
  await expect(chosen.locator("span").first()).toHaveCSS("background-color", "rgb(214, 31, 52)");
});

test("device changes are followed until the visitor has chosen", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Toggle dark theme" }).first().click();
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", "light");
});
