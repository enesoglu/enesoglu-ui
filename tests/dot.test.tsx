import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Dot } from "../src/ui/dot";

describe("Dot", () => {
  it("only decorates, in the size it is given", () => {
    const { container } = render(<Dot size={12} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveStyle({ width: "12px", height: "12px" });
    expect(container.firstChild).not.toHaveClass("enesoglu-hop");
  });

  it("hops when asked", () => {
    const { container } = render(<Dot hop />);
    expect(container.firstChild).toHaveClass("enesoglu-hop");
  });
});
