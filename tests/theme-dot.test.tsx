import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { noFlashThemeScript } from "../src/brand/theme";
import { ThemeDot } from "../src/brand/theme-dot";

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
