import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "../src/ui/badge";

describe("Badge", () => {
  it("caps the number and tells screen readers the words", () => {
    const { container, rerender } = render(<Badge count={99} />);
    expect(container).toHaveTextContent(/^99$/);
    rerender(<Badge count={100} label="100 complaints" />);
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent("99+");
    expect(container.querySelector(".sr-only")).toHaveTextContent("100 complaints");
  });

  it("is not there at zero unless asked", () => {
    const { container, rerender } = render(<Badge count={0} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<Badge count={0} showZero />);
    expect(container).toHaveTextContent("0");
  });
});
