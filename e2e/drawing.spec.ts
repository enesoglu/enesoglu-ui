import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const sheetColumn = (page: Page, app: string) => page.locator(`main > section[aria-label="${app}"]`);
const extraColumn = (page: Page, app: string) => page.locator(`section[aria-label="${app} extras"]`);

test.beforeEach(async ({ page }) => {
  await page.goto("/e2e/fixtures/drawing.html");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
});

test("axe finds no violations in light and dark", async ({ page }) => {
  const light = await new AxeBuilder({ page }).analyze();
  expect(light.violations).toEqual([]);

  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark";
  });
  await page.waitForTimeout(100);
  const dark = await new AxeBuilder({ page }).analyze();
  expect(dark.violations).toEqual([]);
});

test("the sheet at 1440 px has the drawn sizes and positions", async ({ page }) => {
  const rolla = sheetColumn(page, "rolla");
  const box = async (locator: ReturnType<Page["locator"]>) => {
    const rect = await locator.boundingBox();
    expect(rect).not.toBeNull();
    return {
      x: Math.round(rect!.x),
      y: Math.round(rect!.y),
      width: Math.round(rect!.width),
      height: Math.round(rect!.height),
    };
  };

  expect(await box(rolla.locator("svg").first())).toEqual({ x: 286, y: 56, width: 56, height: 56 });
  expect(await box(rolla.getByRole("heading", { name: "rolla" }))).toMatchObject({
    x: 286,
    width: 180,
  });
  expect(await box(rolla.getByRole("button", { name: "Save" }))).toEqual({
    x: 286,
    y: 188,
    width: 180,
    height: 52,
  });
  expect(await box(rolla.getByRole("button", { name: "Cancel" }))).toEqual({
    x: 286,
    y: 252,
    width: 180,
    height: 52,
  });
  expect(await box(rolla.getByRole("tab", { name: "Current" }))).toMatchObject({
    x: 286,
    y: 328,
    height: 44,
  });
  expect(await box(rolla.getByRole("checkbox", { name: "Label" }))).toEqual({
    x: 286,
    y: 442,
    width: 24,
    height: 24,
  });
  expect(await box(rolla.getByRole("radio", { name: "Label" }))).toEqual({
    x: 286,
    y: 490,
    width: 24,
    height: 24,
  });
  expect(await box(rolla.getByRole("switch", { name: "Label" }))).toEqual({
    x: 286,
    y: 544,
    width: 56,
    height: 32,
  });
  expect(await box(rolla.getByRole("progressbar"))).toEqual({
    x: 286,
    y: 700,
    width: 180,
    height: 8,
  });
  expect(await box(rolla.getByLabel("Name"))).toEqual({ x: 286, y: 758, width: 180, height: 52 });

  const radii = await page.evaluate(() => {
    const col = document.querySelector('main > section[aria-label="rolla"]')!;
    const save = [...col.querySelectorAll("button")].find((b) => b.textContent === "Save")!;
    const input = col.querySelector('input[value="Value"]')!;
    return [getComputedStyle(save).borderRadius, getComputedStyle(input).borderRadius];
  });
  expect(radii).toEqual(["14px", "14px"]);
});

test("Tab walks the controls of the sheet in order", async ({ page }) => {
  const controls = sheetColumn(page, "enesoglu");
  for (const control of [
    controls.getByRole("button", { name: "Save" }),
    controls.getByRole("button", { name: "Cancel" }),
    controls.getByRole("tab", { name: "Current" }),
    controls.getByRole("checkbox"),
    controls.getByRole("radio"),
    controls.getByRole("switch"),
    controls.getByRole("textbox", { name: "Name" }),
  ]) {
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
    // fields show focus with their border; everything else with a ring
    if ((await control.evaluate((element) => element.tagName)) !== "INPUT") {
      await expect(control).toHaveCSS("outline-style", "solid");
    }
  }
});

test("buttons and icon buttons activate from the keyboard", async ({ page }) => {
  const save = sheetColumn(page, "enesoglu").getByRole("button", { name: "Save" });
  await save.evaluate((element) => {
    const counter = window as unknown as { clicks?: number };
    counter.clicks = 0;
    element.addEventListener("click", () => {
      counter.clicks = (counter.clicks ?? 0) + 1;
    });
  });
  await save.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  expect(await page.evaluate(() => (window as unknown as { clicks: number }).clicks)).toBe(2);

  const add = extraColumn(page, "enesoglu").getByRole("button", { name: "Add" });
  await add.evaluate((element) => {
    const counter = window as unknown as { clicks?: number };
    counter.clicks = 0;
    element.addEventListener("click", () => {
      counter.clicks = (counter.clicks ?? 0) + 1;
    });
  });
  await add.focus();
  await page.keyboard.press("Space");
  expect(await page.evaluate(() => (window as unknown as { clicks: number }).clicks)).toBe(1);
});

test("tabs walk with arrow keys", async ({ page }) => {
  const col = sheetColumn(page, "rolla");
  const current = col.getByRole("tab", { name: "Current" });
  const section = col.getByRole("tab", { name: "Section" });
  await current.focus();
  await page.keyboard.press("ArrowDown");
  await expect(section).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(section).toHaveAttribute("aria-selected", "true");
  await expect(current).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("ArrowUp");
  await expect(current).toBeFocused();
  await page.keyboard.press("Space");
  await expect(current).toHaveAttribute("aria-selected", "true");
});

test("checkbox, radio and switch toggle from the keyboard", async ({ page }) => {
  const checkbox = sheetColumn(page, "enesoglu").getByRole("checkbox", { name: "Label" });
  await checkbox.focus();
  await expect(checkbox).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Space");
  await expect(checkbox).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("Space");
  await expect(checkbox).toHaveAttribute("aria-checked", "true");

  const group = extraColumn(page, "enesoglu").getByRole("radiogroup", { name: "enesoglu choice" });
  const one = group.getByRole("radio", { name: "Option one" });
  const two = group.getByRole("radio", { name: "Option two" });
  await one.focus();
  await page.keyboard.press("ArrowDown");
  await expect(two).toHaveAttribute("aria-checked", "true");
  await expect(one).toHaveAttribute("aria-checked", "false");
  await page.keyboard.press("ArrowUp");
  await expect(one).toHaveAttribute("aria-checked", "true");

  const toggle = sheetColumn(page, "enesoglu").getByRole("switch", { name: "Label" });
  await toggle.focus();
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-checked", "false");
});

test("text field, textarea and select work from the keyboard", async ({ page }) => {
  const field = sheetColumn(page, "enesoglu").getByLabel("Name");
  await field.focus();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type("New value");
  await expect(field).toHaveValue("New value");

  const note = extraColumn(page, "enesoglu").getByLabel("Note");
  await note.focus();
  await page.keyboard.type("A short note.");
  await expect(note).toHaveValue("A short note.");

  const select = extraColumn(page, "enesoglu").getByRole("combobox", { name: "Language" });
  await select.focus();
  await page.keyboard.press("Enter");
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(select).toContainText("Türkçe");
  await expect(listbox).toBeHidden();
});

test("dialog traps focus, closes with Escape and returns focus", async ({ page }) => {
  const trigger = extraColumn(page, "enesoglu").getByRole("button", { name: "Delete item" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Delete this item?" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("This cannot be undone.");

  for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    const inside = await page.evaluate(() => {
      const active = document.activeElement;
      return active !== null && active.closest('[role="dialog"]') !== null;
    });
    expect(inside).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("dialog close button closes from the keyboard and returns focus", async ({ page }) => {
  const trigger = extraColumn(page, "qr").getByRole("button", { name: "Delete item" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Delete this item?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("sheet traps focus, closes with Escape and returns focus", async ({ page }) => {
  const trigger = extraColumn(page, "rolla").getByRole("button", { name: "Filter" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Filter" });
  await expect(sheet).toBeVisible();

  for (const key of ["Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    const inside = await page.evaluate(() => {
      const active = document.activeElement;
      return active !== null && active.closest('[role="dialog"]') !== null;
    });
    expect(inside).toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("sheet close button closes from the keyboard and returns focus", async ({ page }) => {
  const trigger = extraColumn(page, "cv").getByRole("button", { name: "Filter" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Filter" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Cancel" }).focus();
  await page.keyboard.press("Enter");
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("theme dot switches the theme from the keyboard and remembers the choice", async ({ page }) => {
  const dot = page
    .locator('section[aria-label="Headers"]')
    .getByRole("button", { name: "Toggle dark theme" })
    .first();
  await dot.focus();
  await page.keyboard.press("Space");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(dot).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => localStorage.getItem("enesoglu-theme"))).toBe("dark");
  expect(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe("rgb(14, 14, 14)");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await dot.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => localStorage.getItem("enesoglu-theme"))).toBe("light");
});

test("theme follows the device and a stored choice wins on load", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.evaluate(() => localStorage.setItem("enesoglu-theme", "light"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(
    await page.evaluate(() => getComputedStyle(document.body).backgroundColor),
  ).toBe("rgb(255, 255, 255)");
});

test("motion is on normally: the busy dot hops and the switch dot slides", async ({ page }) => {
  const busyDot = extraColumn(page, "enesoglu").locator(".enesoglu-hop");
  expect(await busyDot.evaluate((element) => getComputedStyle(element).animationName)).toBe(
    "enesoglu-hop",
  );
  const thumb = sheetColumn(page, "enesoglu").getByRole("switch").locator("span");
  const transition = await thumb.evaluate((element) => {
    const style = getComputedStyle(element);
    return { property: style.transitionProperty, duration: style.transitionDuration };
  });
  expect(transition.property).toContain("transform");
  expect(transition.duration).toContain("0.22s");
});

test("with reduced motion nothing moves and colours still change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();

  const busyDot = extraColumn(page, "enesoglu").locator(".enesoglu-hop");
  expect(await busyDot.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
  const before = await busyDot.boundingBox();
  await page.waitForTimeout(150);
  const after = await busyDot.boundingBox();
  expect(after).toEqual(before);

  const toggle = sheetColumn(page, "enesoglu").getByRole("switch");
  await expect(toggle.locator("span")).toHaveCSS("transition-property", "none");
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  await page.evaluate(() => {
    const counter = window as unknown as { viewTransitions?: number };
    counter.viewTransitions = 0;
    const doc = document as unknown as { startViewTransition?: () => unknown };
    const original = doc.startViewTransition?.bind(document);
    doc.startViewTransition = () => {
      counter.viewTransitions = (counter.viewTransitions ?? 0) + 1;
      return original?.();
    };
  });
  const dot = page
    .locator('section[aria-label="Headers"]')
    .getByRole("button", { name: "Toggle dark theme" })
    .first();
  const backgroundBefore = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  await dot.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const backgroundAfter = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  expect(backgroundAfter).not.toBe(backgroundBefore);
  expect(await page.evaluate(() => (window as unknown as { viewTransitions: number }).viewTransitions)).toBe(0);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

for (const width of [360, 390, 768, 1440]) {
  test(`at ${width} px there is no sideways scroll and every target is at least 44 px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.reload();
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const result = await page.evaluate(() => {
      const doc = document.documentElement;
      const sideways = Math.max(doc.scrollWidth, document.body.scrollWidth) - window.innerWidth;
      const selector =
        'a[href], button, input:not([type="hidden"]), textarea, [role="checkbox"], [role="radio"], [role="switch"]';
      const small: { name: string; width: number; height: number }[] = [];
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        if (element.matches('[aria-hidden="true"], :disabled')) continue;
        const labelledRow = element.matches('[role="checkbox"], [role="radio"], [role="switch"]')
          ? element.closest("label")
          : null;
        const rect = (labelledRow ?? element).getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.width < 44 || rect.height < 44) {
          small.push({
            name: element.getAttribute("aria-label") ?? element.textContent?.trim() ?? element.tagName,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          });
        }
      }
      return { sideways, small };
    });
    expect(result.sideways).toBeLessThanOrEqual(0);
    expect(result.small).toEqual([]);
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`axe finds no violations in the open dialog, sheet and select, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.reload();
    const extras = extraColumn(page, "rolla");
    for (const [trigger, role] of [
      [extras.getByRole("button", { name: "Delete item" }), "dialog"],
      [extras.getByRole("button", { name: "Filter" }), "dialog"],
      [extras.getByRole("combobox", { name: "Language" }), "listbox"],
    ] as const) {
      await trigger.click();
      const popup = page.getByRole(role);
      await expect(popup).toBeVisible();
      await page.waitForTimeout(350);
      const result = await new AxeBuilder({ page }).include(`[role="${role}"]`).analyze();
      expect(result.violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(popup).toBeHidden();
    }
  });
}
