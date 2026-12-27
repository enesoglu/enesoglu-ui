import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IconButton } from "../src/ui/icon-button";

describe("IconButton", () => {
  it("is a named button that does not submit by default", () => {
    render(<IconButton aria-label="Ekle">+</IconButton>);
    expect(screen.getByRole("button", { name: "Ekle" })).toHaveAttribute("type", "button");
  });
});
