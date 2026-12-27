import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Heading } from "../src/ui/heading";

describe("Heading", () => {
  it.each([1, 2, 3, 4, 5, 6] as const)("is a heading of level %i", (level) => {
    render(<Heading level={level}>Ayarlar</Heading>);
    expect(screen.getByRole("heading", { level, name: "Ayarlar" })).toBeInTheDocument();
  });

  it("follows the level in size until a size is given", () => {
    const { rerender } = render(<Heading level={2}>Ayarlar</Heading>);
    const large = screen.getByRole("heading").className;
    rerender(
      <Heading level={4} size="large">
        Ayarlar
      </Heading>,
    );
    expect(screen.getByRole("heading", { level: 4 }).className).toBe(large);
    rerender(<Heading level={4}>Ayarlar</Heading>);
    expect(screen.getByRole("heading").className).not.toBe(large);
  });

  it("passes ref, id and focus on", () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      <Heading ref={ref} id="ayarlar" tabIndex={-1}>
        Ayarlar
      </Heading>,
    );
    ref.current?.focus();
    expect(screen.getByRole("heading")).toHaveFocus();
    expect(ref.current).toHaveAttribute("id", "ayarlar");
  });
});
