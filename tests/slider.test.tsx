import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "../src/ui/slider";

describe("Slider", () => {
  it("moves with the keyboard, shows its value and gives it to the form", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <Slider label="Ses" name="volume" defaultValue={40} step={5} onValueChange={onValueChange} />
      </form>,
    );
    const slider = screen.getByRole("slider", { name: "Ses" });
    await userEvent.tab();
    expect(slider).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(45);
    expect(document.querySelector("output")).toHaveTextContent("45");
    expect(new FormData(document.querySelector("form")!).get("volume")).toBe("45");
    await userEvent.keyboard("{End}");
    expect(slider).toHaveAttribute("aria-valuenow", "100");
  });

  it("has two named dots for a range and writes both values", async () => {
    const onValueChange = vi.fn();
    render(
      <Slider
        label="Fiyat"
        defaultValue={[200, 800]}
        max={1000}
        step={100}
        onValueChange={onValueChange}
        thumbLabels={["En az", "En çok"]}
        valueText={([from, to]) => `${from} ile ${to} arası`}
      />,
    );
    expect(screen.getByRole("group", { name: "Fiyat" })).toBeInTheDocument();
    screen.getByRole("slider", { name: "En çok" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith([200, 700]);
    expect(document.querySelector("output")).toHaveTextContent("200 ile 700 arası");
  });

  it("starts at its lowest value and speaks its error", () => {
    render(<Slider aria-label="Boyut" min={10} error="Çok küçük." />);
    const slider = screen.getByRole("slider", { name: "Boyut" });
    expect(slider).toHaveAttribute("aria-valuenow", "10");
    expect(slider).toHaveAccessibleDescription("Çok küçük.");
  });
});
