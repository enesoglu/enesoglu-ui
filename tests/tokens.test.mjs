import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderOutputs } from "../scripts/build-tokens.mjs";

const root = resolve(import.meta.dirname, "..");
const tokens = JSON.parse(readFileSync(resolve(root, "tokens/tokens.json"), "utf8"));

function luminance(hex) {
  const channels = hex.match(/[a-f\d]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe("generated tokens", () => {
  const outputs = renderOutputs(tokens);
  for (const [path, expected] of Object.entries(outputs)) {
    it(`${path} is up to date`, () => {
      expect(readFileSync(resolve(root, path), "utf8")).toBe(expected);
    });
  }

  it("keeps the brand selectors", () => {
    expect(outputs["tokens.css"]).toContain("[data-theme='dark'][data-app='relay']");
    expect(outputs["tokens.css"]).toContain("[data-app='rolla']");
    expect(outputs["tokens.css"]).toContain("@theme inline");
  });
});

describe("token contrast", () => {
  for (const theme of ["light", "dark"]) {
    const colors = tokens.themes[theme];
    it(`${theme} text, large text and control edges meet their thresholds`, () => {
      expect(contrast(colors.ink, colors.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors.quiet, colors.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors.error, colors.paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors.fixed, colors.paper)).toBeGreaterThanOrEqual(3);
      expect(contrast(colors.edge, colors.paper)).toBeGreaterThanOrEqual(3);
    });

    for (const [app, values] of Object.entries(tokens.apps)) {
      it(`${app} ${theme} accent text and button label meet 4.5:1`, () => {
        const accent = theme === "dark" ? values.darkAccent : values.accent;
        const accentText = theme === "dark" ? values.darkAccentText : values.accentText;
        expect(contrast(values.onAccent, accent)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(accentText, colors.paper)).toBeGreaterThanOrEqual(4.5);
      });
    }

    it(`enesoglu ${theme} primary button meets 4.5:1`, () => {
      const foreground = theme === "dark" ? colors.paper : colors.ink;
      const background = theme === "dark" ? colors.ink : colors.paper;
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
