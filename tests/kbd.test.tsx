import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Kbd } from "../src/ui/kbd";

const signs = (element: Element) =>
  [...element.querySelectorAll("kbd")].map((cap) => (cap.querySelector("[aria-hidden]") ?? cap).textContent);

/** What a screen reader hears: everything that is not hidden. */
function heard(element: Element) {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden]").forEach((node) => node.remove());
  return copy.textContent;
}

describe("Kbd", () => {
  it("has the signs of a Mac and reads their names", () => {
    const { container } = render(<Kbd platform="mac" keys="Mod+Shift+K" />);
    expect(signs(container.firstElementChild!)).toEqual(["⌘", "⇧", "K"]);
    expect(heard(container)).toBe("Command+Shift+K");
  });

  it("has words on other computers", () => {
    const { container } = render(<Kbd platform="other" keys="mod+Alt+Up" />);
    expect(signs(container.firstElementChild!)).toEqual(["Ctrl", "Alt", "↑"]);
    expect(heard(container)).toBe("Control+Alt+Up");
  });

  it("says then between keys pressed one after the other, and translates", () => {
    const { container } = render(<Kbd platform="other" keys="G Delete" thenLabel="sonra" names={{ Delete: "Sil" }} />);
    expect(heard(container)).toBe("G sonra Sil");
  });

  it("renders on the server as other computers", () => {
    expect(renderToString(<Kbd keys="Mod+K" />)).toContain("Ctrl");
  });
});
