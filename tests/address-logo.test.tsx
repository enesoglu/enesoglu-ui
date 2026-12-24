import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AddressLogo } from "../src/brand/address-logo";
import { addressLogos } from "../src/brand/address-logo-data";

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
