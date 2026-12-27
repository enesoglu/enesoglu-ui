import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** axe finds nothing, in the whole page or in one part such as an open `[role="dialog"]`. */
export async function expectAccessible(page: Page, part?: string) {
  const axe = new AxeBuilder({ page });
  const { violations } = await (part ? axe.include(part) : axe).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => `${node.html} ${node.failureSummary}`) })),
  ).toEqual([]);
}

/** Nothing scrolls sideways and everything that can be pressed is at least 44 px. */
export async function expectFits(page: Page) {
  const result = await page.evaluate(() => {
    const doc = document.documentElement;
    const sideways = Math.max(doc.scrollWidth, document.body.scrollWidth) - window.innerWidth;
    const small: string[] = [];
    const pressable =
      'a[href], button, summary, select, textarea, input:not([type="hidden"]), ' +
      '[role="button"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="option"], [role^="menuitem"], [role="slider"]';
    for (const element of document.querySelectorAll<HTMLElement>(pressable)) {
      if (element.closest('[aria-hidden="true"], [inert]') || element.matches(":disabled")) continue;
      // a control inside its label is pressed through the whole row, an input through its box
      const area = element.closest("label") ?? (element.matches("input") ? element.parentElement! : element);
      const own = element.getBoundingClientRect();
      const rect = area.getBoundingClientRect();
      const width = Math.max(own.width, rect.width);
      const height = Math.max(own.height, rect.height);
      if (own.width <= 1 || own.height <= 1) continue; // not drawn, or only for screen readers
      if (width < 43.5 || height < 43.5) {
        small.push(`${element.getAttribute("aria-label") ?? element.textContent}: ${width} × ${height}`);
      }
    }
    return { sideways, small };
  });
  expect(result.sideways).toBeLessThanOrEqual(0);
  expect(result.small).toEqual([]);
}
