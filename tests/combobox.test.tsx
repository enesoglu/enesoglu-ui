import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "../src/ui/combobox";

const cities = [
  { value: "ank", label: "Ankara" },
  { value: "ist", label: "İstanbul" },
  { value: "izm", label: "İzmir" },
];
const formValues = (name: string) => new FormData(document.querySelector("form")!).getAll(name);
const rows = () => screen.queryAllByRole("option").map((row) => row.textContent);

describe("Combobox", () => {
  it("narrows the list down and gives the form the value of the picked row", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <Combobox label="Şehir" name="city" options={cities} locale="tr" onValueChange={onValueChange} />
      </form>,
    );
    const input = screen.getByRole("combobox", { name: "Şehir" });
    await userEvent.type(input, "iz");
    await waitFor(() => expect(rows()).toEqual(["İzmir"]));
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("izm");
    expect(input).toHaveValue("İzmir");
    expect(formValues("city")).toEqual(["izm"]);
  });

  it("is cleared to null", async () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Şehir" options={cities} defaultValue="ank" clearLabel="Temizle" onValueChange={onValueChange} />);
    expect(screen.getByRole("combobox")).toHaveValue("Ankara");
    await userEvent.click(screen.getByRole("button", { name: "Temizle" }));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("keeps several as chips that can be taken back", async () => {
    const onValueChange = vi.fn();
    render(
      <form>
        <Combobox
          multiple
          label="Duraklar"
          name="stops"
          options={cities}
          defaultValue={["ank"]}
          removeLabel={(name) => `${name} sil`}
          onValueChange={onValueChange}
        />
      </form>,
    );
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByRole("option", { name: "İstanbul" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["ank", "ist"]);
    expect(formValues("stops")).toEqual(["ank", "ist"]);
    await userEvent.keyboard("{Escape}");
    await userEvent.click(await screen.findByRole("button", { name: "Ankara sil" }));
    expect(formValues("stops")).toEqual(["ist"]);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("takes words of one's own only with allowFree", async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Combobox label="Şehir" options={cities} emptyText="Yok" onValueChange={onValueChange} />);
    await userEvent.type(screen.getByRole("combobox"), "Roma");
    expect(await screen.findByText("Yok")).toBeInTheDocument();
    expect(rows()).toEqual([]);
    rerender(<Combobox label="Şehir" options={cities} allowFree freeText={(q) => `${q} kullan`} onValueChange={onValueChange} />);
    await waitFor(() => expect(rows()).toEqual(["Roma kullan"]));
    await userEvent.click(screen.getByRole("option"));
    expect(onValueChange).toHaveBeenLastCalledWith("Roma");
    expect(screen.getByRole("combobox")).toHaveValue("Roma");
  });

  it("folds case using locale when allowFree checks for an existing row", async () => {
    const turkish = [...cities, { value: "igd", label: "Iğdır" }];
    const { unmount } = render(<Combobox label="Şehir" options={turkish} locale="tr" allowFree freeText={(q) => `${q} kullan`} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Şehir" }), "izmir");
    await waitFor(() => expect(rows()).toEqual(["İzmir"]));
    unmount();

    render(<Combobox label="Şehir" options={turkish} locale="tr" allowFree freeText={(q) => `${q} kullan`} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Şehir" }), "iğdır");
    await waitFor(() => expect(rows()).toContain("iğdır kullan"));
  });

  it("does not offer a free option whose value matches an existing option", async () => {
    render(<Combobox label="Şehir" options={cities} allowFree freeText={(q) => `${q} kullan`} />);
    await userEvent.type(screen.getByRole("combobox", { name: "Şehir" }), "ank");
    await waitFor(() => expect(rows()).toEqual(["Ankara"]));
  });

  it("says that it is loading, and shows what the server found as it is", async () => {
    const onQueryChange = vi.fn();
    const { rerender } = render(<Combobox label="Şehir" options={[]} filter={false} loading loadingText="Yükleniyor" onQueryChange={onQueryChange} />);
    await userEvent.type(screen.getByRole("combobox"), "başkent");
    expect(onQueryChange).toHaveBeenLastCalledWith("başkent");
    expect(await screen.findByText("Yükleniyor")).toBeInTheDocument();
    rerender(<Combobox label="Şehir" options={[cities[0]]} filter={false} onQueryChange={onQueryChange} />);
    await waitFor(() => expect(rows()).toEqual(["Ankara"]));
  });

  it("groups its rows, carries data-app and forwards the ref and the error", async () => {
    const ref = createRef<HTMLInputElement>();
    render(<Combobox ref={ref} label="Şehir" error="Bir şehir seç." data-app="qr" options={cities.map((city) => ({ ...city, group: "Türkiye" }))} />);
    expect(ref.current).toBe(screen.getByRole("combobox", { name: "Şehir" }));
    expect(ref.current).toBeInvalid();
    expect(ref.current).toHaveAccessibleDescription("Bir şehir seç.");
    await userEvent.click(ref.current!);
    expect(await screen.findByRole("group", { name: "Türkiye" })).toBeInTheDocument();
    expect(screen.getByRole("listbox").closest("[data-app]")).toHaveAttribute("data-app", "qr");
  });

  it("keeps the names of what was chosen when a new search of the server leaves them out", async () => {
    const search = (options: typeof cities) => (
      <>
        <Combobox label="Şehir" options={options} filter={false} defaultValue="ank" />
        <Combobox multiple label="Duraklar" options={options} filter={false} defaultValue={["ank"]} removeLabel={(name) => `${name} sil`} />
      </>
    );
    const { rerender } = render(search([cities[0]]));
    await userEvent.type(screen.getByRole("combobox", { name: "Duraklar" }), "izm");
    rerender(search([cities[2]]));
    expect(await screen.findByRole("option", { name: "İzmir" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ankara sil", hidden: true })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Şehir", hidden: true })).toHaveValue("Ankara");
  });
});
