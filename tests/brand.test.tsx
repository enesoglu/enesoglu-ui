import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddressLogo } from "../src/brand/address-logo";
import { addressLogos } from "../src/brand/address-logo-data";
import { AppShape } from "../src/brand/app-shape";
import { Icon, iconPaths } from "../src/brand/icon";
import { noFlashThemeScript } from "../src/brand/theme";
import { ThemeDot } from "../src/brand/theme-dot";

describe("AppShape", () => {
  it.each(["enesoglu", "rolla", "receipt", "qr", "cv", "relay"] as const)(
    "draws the %s mark with its own ratio",
    (app) => {
      const { container } = render(<AppShape app={app} height={56} />);
      const svg = container.querySelector("svg");
      expect(svg).toHaveAttribute("height", "56");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      const [minX, , width, height] = svg!.getAttribute("viewBox")!.split(" ").map(Number);
      expect(svg!.getAttribute("viewBox")).toBe(
        { enesoglu: "0 0 100 100", rolla: "20 0 60 100", receipt: "13 0 74 100", qr: "0 0 100 100", cv: "10 0 80 100", relay: "0 0 127.78 100" }[app],
      );
      // width follows the mark's own ratio: viewBox width scaled by height.
      expect(width / height).toBeGreaterThan(0.4);
      expect(width / height).toBeLessThan(1.3);
      expect(minX).toBeGreaterThanOrEqual(0);
    },
  );

  it("fills the main shape with the theme colour and keeps partner colours", () => {
    const { container } = render(<AppShape app="rolla" height={34} />);
    const paths = container.querySelectorAll("path");
    expect(paths[0]).toHaveAttribute("fill", "currentColor");
    expect(paths[1]).toHaveAttribute("fill", "#FFC71F");
  });

  it("keeps relay's cable orange in both themes", () => {
    const { container } = render(<AppShape app="relay" height={34} />);
    const paths = container.querySelectorAll("path");
    expect(paths[1]).toHaveAttribute("fill", "#EE6530");
  });
});

describe("AddressLogo", () => {
  it("is the plain wordmark for enesoglu", () => {
    render(<AddressLogo app="enesoglu" height={32} />);
    const svg = screen.getByRole("img", { name: "enesoglu" });
    expect(svg).toHaveAttribute("viewBox", addressLogos.enesoglu.viewBox);
  });

  it.each(["rolla", "receipt", "qr", "cv", "relay"] as const)(
    "names the %s address and draws the app shape as the dot",
    (app) => {
      const { container } = render(<AddressLogo app={app} height={32} />);
      expect(screen.getByRole("img", { name: `${app}.enesoglu` })).toBeInTheDocument();
      const paths = container.querySelectorAll("path");
      // name lettering, dot paths, enesoglu lettering
      expect(paths.length).toBe(
        1 + addressLogos[app].dot.paths.length + 1,
      );
      expect(paths[0]).toHaveAttribute("fill", "currentColor");
      expect(paths[paths.length - 1]).toHaveAttribute("fill", "var(--color-ink)");
    },
  );
});

describe("Icon", () => {
  it.each(Object.keys(iconPaths) as (keyof typeof iconPaths)[])("draws %s", (name) => {
    const { container } = render(<Icon name={name} />);
    const path = container.querySelector("path");
    expect(path).toHaveAttribute("stroke", "currentColor");
    expect(path!.getAttribute("d")).toBe(iconPaths[name]);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it.each([
    [24, undefined, 2.4],
    [18, undefined, 2.4],
    [16, 2.6, 2.6],
  ])("draws the same line width on the screen at %s px", (size, strokeWidth, onScreen) => {
    const { container } = render(<Icon name="check" size={size} strokeWidth={strokeWidth} />);
    const inViewBox = Number(container.querySelector("path")!.getAttribute("stroke-width"));
    expect((inViewBox * size) / 24).toBeCloseTo(onScreen);
  });
});

describe("theme", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
    vi.unstubAllGlobals();
    cleanup();
  });

  it("reads the device when no script set the theme", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener() {},
      removeEventListener() {},
    }));
    render(<ThemeDot />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("ships the same script as a file and as a string", () => {
    const file = readFileSync("public/theme-init.js", "utf8");
    expect(file.slice(file.indexOf("*/") + 2).trim()).toBe(noFlashThemeScript);
  });
});
