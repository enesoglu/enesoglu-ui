import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FileDrop } from "../src/ui/file-drop";

const file = (name: string, type = "image/png", size = 10) => new File([new Uint8Array(size)], name, { type });
const names = () => screen.queryAllByRole("listitem").map((row) => row.querySelector("span")!.textContent);
const drop = (files: File[]) => fireEvent.drop(screen.getByLabelText("Fişler"), { dataTransfer: { files } });

describe("FileDrop", () => {
  it("adds chosen files to its list and removes them again", async () => {
    const onValueChange = vi.fn();
    render(<FileDrop label="Fişler" multiple onValueChange={onValueChange} removeLabel={(name) => `${name} sil`} listLabel="Seçilenler" />);
    const [a, b] = [file("a.png", "image/png", 2_400_000), file("b.png")];
    await userEvent.upload(screen.getByLabelText("Fişler"), a);
    await userEvent.upload(screen.getByLabelText("Fişler"), b);
    expect(onValueChange).toHaveBeenLastCalledWith([a, b]);
    expect(names()).toEqual(["a.png", "b.png"]);
    expect(within(screen.getByRole("list", { name: "Seçilenler" })).getByText("2.4 MB")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "a.png sil" }));
    expect(onValueChange).toHaveBeenLastCalledWith([b]);
    expect(screen.getByLabelText("Fişler")).toHaveFocus();
  });

  it("turns away dropped files of another kind, too large or too many, by name", () => {
    const onReject = vi.fn();
    render(
      <FileDrop
        label="Fişler"
        multiple
        accept="image/*,.pdf"
        maxSize={100}
        maxFiles={2}
        onReject={onReject}
        rejectText={(one, reason) => `${one.name}: ${reason}`}
      />,
    );
    drop([file("a.png"), file("b.txt", "text/plain"), file("c.png", "image/png", 200), file("d.PDF", ""), file("e.png")]);
    expect(names()).toEqual(["a.png", "d.PDF"]);
    expect(onReject.mock.calls[0][0].map((one: { reason: string }) => one.reason)).toEqual(["type", "size", "count"]);
    expect(screen.getByLabelText("Fişler")).toHaveAccessibleDescription(/b\.txt: type.*c\.png: size.*e\.png: count/);
    expect(screen.getByRole("status")).toHaveTextContent("b.txt: type");
  });

  it("holds one file without `multiple`, and keeps it when the next one is turned away", () => {
    render(<FileDrop label="Fişler" accept=".png" />);
    drop([file("a.png")]);
    drop([file("b.png")]);
    expect(names()).toEqual(["b.png"]);
    drop([file("c.txt")]);
    expect(names()).toEqual(["b.png"]);
  });

  it("writes progress and errors into the rows", () => {
    const [a, b] = [file("a.png"), file("b.png")];
    render(<FileDrop label="Fişler" multiple value={[a, b]} stateOf={(one) => (one === a ? { progress: 40 } : { error: "Bozuk." })} />);
    expect(screen.getByRole("progressbar", { name: "a.png" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("Bozuk.")).toBeInTheDocument();
  });

  it("speaks its error and can be off", () => {
    render(<FileDrop label="Fişler" error="Bir foto ekle." disabled />);
    expect(screen.getByLabelText("Fişler")).toHaveAccessibleDescription("Bir foto ekle.");
    expect(screen.getByLabelText("Fişler")).toBeDisabled();
  });

  it("empties a controlled list when the form is reset", () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [files, setFiles] = useState([file("a.png")]);
      return (
        <form aria-label="Form">
          <FileDrop
            label="Fişler"
            value={files}
            onValueChange={(next) => {
              onValueChange(next);
              setFiles(next);
            }}
          />
        </form>
      );
    }
    render(<Controlled />);
    expect(names()).toEqual(["a.png"]);
    fireEvent.reset(screen.getByRole("form"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith([]);
    expect(names()).toEqual([]);
    // nothing is left to report
    fireEvent.reset(screen.getByRole("form"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });
});
