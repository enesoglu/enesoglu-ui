import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SplitPane } from "../src/ui/split-pane";

describe("SplitPane", () => {
  it("is two named panes around a separator that says its size", () => {
    render(
      <SplitPane labels={["Kod", "Baskı"]} defaultSize={60}>
        <p>Left</p>
        <p>Right</p>
      </SplitPane>,
    );
    expect(screen.getByRole("region", { name: "Kod" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Baskı" })).toBeInTheDocument();
    const line = screen.getByRole("separator", { name: "Kod size" });
    expect(line).toHaveAttribute("aria-orientation", "vertical");
    expect(line).toHaveAttribute("aria-valuemin", "0");
    expect(line).toHaveAttribute("aria-valuemax", "100");
    expect(line).toHaveAttribute("aria-valuenow", "60");
  });

  it("moves the line with the arrow keys and tells the app", async () => {
    const onResize = vi.fn();
    render(
      <SplitPane labels={["Kod", "Baskı"]} defaultSize={50} onResize={onResize}>
        <p>Left</p>
        <p>Right</p>
      </SplitPane>,
    );
    const line = screen.getByRole("separator");
    line.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(line).toHaveAttribute("aria-valuenow", "52");
    expect(onResize).toHaveBeenLastCalledWith(52);
    await userEvent.keyboard("{End}");
    expect(line).toHaveAttribute("aria-valuenow", "100");
    await userEvent.keyboard("{Home}");
    expect(line).toHaveAttribute("aria-valuenow", "0");
  });

  it("holds the line where the app puts it", () => {
    render(
      <SplitPane labels={["Kod", "Baskı"]} size={70}>
        <p>Left</p>
        <p>Right</p>
      </SplitPane>,
    );
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "70");
  });

  it("stays inside the bounds it is given", async () => {
    render(
      <SplitPane labels={["Kod", "Baskı"]} defaultSize={30} min={20} max={40}>
        <p>Left</p>
        <p>Right</p>
      </SplitPane>,
    );
    const line = screen.getByRole("separator");
    line.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(line).toHaveAttribute("aria-valuenow", "20");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(line).toHaveAttribute("aria-valuenow", "40");
  });

  it("folds the first pane away with Enter and brings it back", async () => {
    function Held() {
      const [size, setSize] = useState(64);
      return (
        <SplitPane labels={["Kod", "Baskı"]} size={size} onResize={setSize}>
          <p>Left</p>
          <p>Right</p>
        </SplitPane>
      );
    }
    render(<Held />);
    const line = screen.getByRole("separator");
    line.focus();
    await userEvent.keyboard("{Enter}");
    expect(line).toHaveAttribute("aria-valuenow", "0");
    await userEvent.keyboard("{Enter}");
    expect(line).toHaveAttribute("aria-valuenow", "64");
  });
});
