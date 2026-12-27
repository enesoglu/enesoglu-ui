import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Code, CodeBlock } from "../src/ui/code-block";

afterEach(() => vi.unstubAllGlobals());

describe("CodeBlock", () => {
  it("is named, reached with Tab and keeps its lines", () => {
    render(<CodeBlock label="Kurulum komutu" code={"bir\niki"} />);
    const code = screen.getByRole("group", { name: "Kurulum komutu" });
    expect(code).toHaveAttribute("tabindex", "0");
    expect(code.textContent).toBe("bir\niki");
  });

  it("copies the text and not what the highlighter drew", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(
      <CodeBlock label="ayar" copyLabel="Ayarı kopyala" copiedLabel="Kopyalandı" code="tema = koyu">
        <b>1</b> tema = koyu
      </CodeBlock>,
    );
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Ayarı kopyala" })));
    expect(writeText).toHaveBeenCalledWith("tema = koyu");
    expect(screen.getByRole("status")).toHaveTextContent("Kopyalandı");
  });

  it("has a title and no copy button when asked", () => {
    render(<CodeBlock label="ayar" title="ayar.json" code="{}" copy={false} />);
    expect(screen.getByText("ayar.json")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("leaves its lines out where a row already has them", () => {
    const { container, rerender } = render(<CodeBlock label="ayar" code="{}" />);
    expect(container.firstChild).toHaveClass("border-y");
    rerender(<CodeBlock label="ayar" code="{}" lines={false} />);
    expect(container.firstChild).not.toHaveClass("border-y");
  });

  it("draws a word of code in a sentence", () => {
    render(<Code>koyu</Code>);
    expect(screen.getByText("koyu").tagName).toBe("CODE");
  });
});
