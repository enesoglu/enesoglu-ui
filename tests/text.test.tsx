import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Prose, Text } from "../src/ui/text";

describe("Text", () => {
  it("is a paragraph, or the element it is given", () => {
    const { rerender } = render(<Text>Toplam</Text>);
    expect(screen.getByText("Toplam").tagName).toBe("P");
    rerender(<Text as="span">Toplam</Text>);
    expect(screen.getByText("Toplam").tagName).toBe("SPAN");
  });

  it("draws tone, weight and figures", () => {
    render(
      <Text tone="quiet" weight="bold" numeric className="mt-2">
        12,50
      </Text>,
    );
    expect(screen.getByText("12,50")).toHaveClass("text-quiet", "font-bold", "tabular-nums", "mt-2");
  });
});

describe("Prose", () => {
  it("wraps plain HTML and passes attributes on", () => {
    render(
      <Prose lang="tr" data-testid="yazi">
        <h2>Başlık</h2>
      </Prose>,
    );
    expect(screen.getByTestId("yazi")).toHaveClass("enesoglu-prose");
    expect(screen.getByTestId("yazi")).toHaveAttribute("lang", "tr");
    expect(screen.getByRole("heading", { name: "Başlık" })).toBeInTheDocument();
  });
});
