import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InlineLoading } from "../src/ui/inline-loading";

describe("InlineLoading", () => {
  it("keeps one live line through every state", () => {
    const { rerender } = render(<InlineLoading state="idle">Hazır</InlineLoading>);
    const line = screen.getByRole("status");
    expect(line).toBeEmptyDOMElement();

    rerender(<InlineLoading state="working">Kaydediliyor</InlineLoading>);
    expect(screen.getByRole("status")).toBe(line);
    expect(line).toHaveTextContent("Kaydediliyor");
    expect(line.querySelector(".enesoglu-hop")).toBeInTheDocument();

    rerender(<InlineLoading state="done">Kaydedildi</InlineLoading>);
    expect(line).toHaveTextContent("Kaydedildi");
    expect(line.querySelector(".enesoglu-hop")).not.toBeInTheDocument();
    expect(line).not.toHaveClass("text-error");

    rerender(<InlineLoading state="failed">Kaydedilemedi</InlineLoading>);
    expect(line).toHaveClass("text-error");
    expect(line.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("moves only after a change", () => {
    const { rerender } = render(<InlineLoading state="working">Bir</InlineLoading>);
    const line = screen.getByRole("status");
    expect(line.firstChild).not.toHaveClass("duration-row");
    rerender(<InlineLoading state="done">İki</InlineLoading>);
    expect(line.firstChild).toHaveClass("duration-row");
  });
});
