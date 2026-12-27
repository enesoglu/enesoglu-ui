// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppHeader } from "../src/brand/app-header";
import { ThemeDot } from "../src/brand/theme-dot";
import { AppShell } from "../src/ui/app-shell";

/** A server has no `document`: the theme dot is drawn for light and corrects itself in the browser. */
describe("the frame of a page on a server", () => {
  it("draws the theme dot, the header and the shell", () => {
    expect(renderToString(<ThemeDot />)).toContain('aria-pressed="false"');
    expect(renderToString(<AppHeader app="qr" />)).toContain("Toggle dark theme");
    expect(renderToString(<AppShell app="qr">The page</AppShell>)).toContain("The page");
  });
});
