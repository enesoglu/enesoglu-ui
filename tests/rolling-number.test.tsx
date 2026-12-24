import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RollingNumber } from "../src/ui/rolling-number";

/** What a screen reader hears: everything that is not hidden. */
function heard(element: Element) {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden]").forEach((node) => node.remove());
  return copy.textContent;
}

describe("RollingNumber", () => {
  it("gives screen readers the finished number, once", () => {
    const { container, rerender } = render(
      <RollingNumber value={1284.5} locale="tr-TR" format={{ minimumFractionDigits: 2 }} suffix=" TL" />,
    );
    expect(heard(container)).toBe("1.284,50 TL");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(<RollingNumber value={9} locale="tr-TR" suffix=" TL" />);
    expect(heard(container)).toBe("9 TL");
  });

  it("reads a change out only when asked", () => {
    const { rerender } = render(<RollingNumber announce value={3} />);
    const status = screen.getByRole("status");
    rerender(<RollingNumber announce value={4} />);
    expect(status).toHaveTextContent("4");
  });
});
