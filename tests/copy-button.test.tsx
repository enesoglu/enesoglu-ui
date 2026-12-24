import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../src/ui/copy-button";

const writeText = vi.fn();
const press = () => act(async () => void fireEvent.click(screen.getByRole("button")));

beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("CopyButton", () => {
  it("copies, says so for two seconds and goes back", async () => {
    const onCopied = vi.fn();
    render(<CopyButton value="abc" label="Kopyala" copiedLabel="Kopyalandı" onCopied={onCopied} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await press();
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(onCopied).toHaveBeenCalledWith("abc");
    expect(screen.getByRole("button", { name: "Kopyalandı" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Kopyalandı");
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "Kopyala" })).toBeInTheDocument();
  });

  it.each([
    ["the browser refuses", () => writeText.mockRejectedValue(new Error())],
    ["there is no clipboard", () => vi.stubGlobal("navigator", {})],
  ])("says that it failed when %s", async (_, arrange) => {
    arrange();
    const onCopied = vi.fn();
    render(<CopyButton value="abc" failedLabel="Kopyalanamadı" onCopied={onCopied} />);
    await press();
    expect(screen.getByRole("status")).toHaveTextContent("Kopyalanamadı");
    expect(onCopied).not.toHaveBeenCalled();
  });

  it("starts its two seconds again on a second press", async () => {
    render(<CopyButton value="abc" />);
    await press();
    act(() => vi.advanceTimersByTime(1500));
    await press();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("makes the value when pressed and keeps its name as an icon", async () => {
    render(<CopyButton iconOnly label="Bağlantıyı kopyala" value={async () => "geç"} />);
    await press();
    expect(writeText).toHaveBeenCalledWith("geç");
    expect(screen.getByRole("button", { name: "Bağlantıyı kopyala" })).toBeInTheDocument();
  });

  it("lets the caller stop it", async () => {
    render(<CopyButton value="abc" onClick={(event) => event.preventDefault()} />);
    await press();
    expect(writeText).not.toHaveBeenCalled();
  });
});
