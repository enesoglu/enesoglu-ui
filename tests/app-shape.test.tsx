import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShape } from "../src/brand/app-shape";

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
