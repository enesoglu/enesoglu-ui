import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Icon, iconPaths } from "../src/brand/icon";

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
