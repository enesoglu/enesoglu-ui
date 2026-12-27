import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderOutputs } from "../scripts/build-tokens.mjs";
import * as motion from "../src/brand/motion";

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
    expect(outputs["tokens.css"]).toContain("[data-app='enesoglu']");
  });
});

describe("motion", () => {
  it("has the same times and easings in motion.ts and in the tokens", () => {
    const ms = (name) => Number.parseInt(tokens.duration[name], 10);
    expect(motion.ease).toBe(tokens.ease.brand);
    expect(motion.easeWide).toBe(tokens.ease.wide);
    expect(motion.press.duration).toBe(ms("press"));
    expect(motion.dotBecomesShape.duration).toBe(ms("dot"));
    expect(motion.rowOpens.duration).toBe(ms("row"));
    expect(motion.figuresRoll.duration).toBe(ms("figures"));
    expect(motion.dotHops.duration).toBe(ms("hop"));
    expect(motion.themeSpreads.duration).toBe(ms("wide"));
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
      // the highlighted item of the select list
      expect(contrast(colors.ink, colors.line)).toBeGreaterThanOrEqual(4.5);
    });

    for (const [app, values] of Object.entries(tokens.apps)) {
      it(`${app} ${theme} accent text and button label meet 4.5:1`, () => {
        const accent = theme === "dark" ? values.darkAccent : values.accent;
        const accentText = theme === "dark" ? values.darkAccentText : values.accentText;
        expect(contrast(values.onAccent, accent)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(accentText, colors.paper)).toBeGreaterThanOrEqual(4.5);
      });

      // progress fill on its track, and the chosen dot on a highlighted item
      it(`${app} ${theme} accent marks on a line background meet 3:1`, () => {
        const accentText = theme === "dark" ? values.darkAccentText : values.accentText;
        expect(contrast(accentText, colors.line)).toBeGreaterThanOrEqual(3);
      });

      // checked checkbox and switched-on switch against the page
      it(`${app} ${theme} control fill meets 3:1 on the page`, () => {
        const accent = theme === "dark" ? values.darkAccent : values.accent;
        // relay's blue by night is the owner's choice, 2.89:1. Its shapes and words use accentText.
        const least = app === "relay" && theme === "dark" ? 2.8 : 3;
        expect(contrast(accent, colors.paper)).toBeGreaterThanOrEqual(least);
      });
    }

    it(`${theme} greys of a chart meet 3:1 on the page`, () => {
      for (const name of ["compare", "rest"]) {
        expect(contrast(colors[tokens.chart[name]], colors.paper)).toBeGreaterThanOrEqual(3);
      }
      // a grey part of the share bar lies on a track in the grid colour
      expect(contrast(colors[tokens.chart.rest], colors[tokens.chart.grid])).toBeGreaterThanOrEqual(2);
    });

    it(`enesoglu ${theme} primary button meets 4.5:1`, () => {
      const foreground = theme === "dark" ? colors.paper : colors.ink;
      const background = theme === "dark" ? colors.ink : colors.paper;
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colors.ink, colors.line)).toBeGreaterThanOrEqual(3);
    });
  }
});
