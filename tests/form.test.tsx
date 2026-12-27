import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { Checkbox } from "../src/ui/checkbox";
import { CheckboxGroup } from "../src/ui/checkbox-group";
import { Combobox } from "../src/ui/combobox";
import { Form, useFormState, type FormErrors } from "../src/ui/form";
import { Select } from "../src/ui/select";
import { Switch } from "../src/ui/switch";
import { TextField } from "../src/ui/text-field";

function Mail() {
  const { error } = useFormState();
  return <TextField label="E-posta" name="email" type="email" required error={error("email")} />;
}

const send = () => userEvent.click(screen.getByRole("button", { name: "Gönder" }));

describe("Form", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows what is wrong, goes to the first field, and lets an error go when its field changes", async () => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit} messageFor={(name, { valueMissing }) => `${name}: ${valueMissing ? "eksik" : "yanlış"}`}>
        {({ error }) => (
          <>
            <TextField label="Ad" name="name" required error={error("name")} />
            <Mail />
            <Button type="submit">Gönder</Button>
          </>
        )}
      </Form>,
    );
    const name = screen.getByRole("textbox", { name: "Ad" });
    await send();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription("name: eksik");
    expect(screen.getByRole("textbox", { name: "E-posta" })).toHaveAccessibleDescription("email: eksik");

    await userEvent.type(name, "Ada");
    await waitFor(() => expect(name).toBeValid());
    expect(screen.getByRole("textbox", { name: "E-posta" })).toBeInvalid();

    await userEvent.type(screen.getByRole("textbox", { name: "E-posta" }), "ada");
    await send();
    expect(screen.getByRole("textbox", { name: "E-posta" })).toHaveAccessibleDescription("email: yanlış");
    await userEvent.type(screen.getByRole("textbox", { name: "E-posta" }), "@example.com");
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(Object.fromEntries(onSubmit.mock.calls[0][0])).toEqual({ name: "Ada", email: "ada@example.com" });
  });

  it("waits for the answer once and shows its errors", async () => {
    let answer!: (errors: FormErrors) => void;
    const onSubmit = vi.fn(() => new Promise((done) => (answer = done)));
    render(
      <Form onSubmit={onSubmit}>
        {({ error, submitting }) => (
          <>
            <TextField label="Ad" name="name" defaultValue="Ada" error={error("name")} />
            <Button type="submit" busy={submitting}>
              Gönder
            </Button>
          </>
        )}
      </Form>,
    );
    await send();
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    act(() => document.querySelector("form")!.requestSubmit());
    expect(onSubmit).toHaveBeenCalledOnce();
    await act(async () => answer({ name: "Bu ad alınmış.", other: "Kaydedilmedi." }));
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Bu ad alınmış.");
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("alert")).toHaveTextContent("Kaydedilmedi.");
  });

  it("finds lists too, and lists every error on top with `summary`", async () => {
    const options = [{ value: "a", label: "Ankara" }];
    render(
      <Form onSubmit={() => undefined} summary={(count) => `${count} alan eksik`} messageFor={(name) => `${name} seç.`}>
        {({ error }) => (
          <>
            <Select label="Şehir" name="city" required options={options} error={error("city")} />
            <Combobox multiple label="Duraklar" name="stops" required options={options} error={error("stops")} />
            <Button type="submit">Gönder</Button>
          </>
        )}
      </Form>,
    );
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent("2 alan eksik");
    const stops = screen.getByRole("combobox", { name: "Duraklar" });
    await userEvent.click(screen.getByRole("button", { name: "stops seç." }));
    expect(stops).toHaveFocus();
    expect(stops).toHaveAccessibleDescription("stops seç.");
    await userEvent.click(stops);
    await userEvent.click(await screen.findByRole("option", { name: "Ankara" }));
    await waitFor(() => expect(stops).toBeValid());
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("alert")).toHaveTextContent("1 alan eksik");
  });

  it("gives every field its first value back on reset", async () => {
    render(
      <Form aria-label="Ayarlar" messageFor={() => "Eksik."}>
        {({ error }) => (
          <>
            <TextField label="Ad" name="name" defaultValue="Ada" required error={error("name")} />
            <CheckboxGroup label="Diller" name="languages" options={[{ value: "tr", label: "Türkçe" }]} defaultValue={["tr"]} />
            <Button type="submit">Gönder</Button>
            <Button type="reset">Geri al</Button>
          </>
        )}
      </Form>,
    );
    const form = screen.getByRole<HTMLFormElement>("form", { name: "Ayarlar" });
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.click(screen.getByRole("checkbox"));
    await send();
    expect(screen.getByRole("textbox")).toBeInvalid();
    await userEvent.click(screen.getByRole("button", { name: "Geri al" }));
    expect(screen.getByRole("textbox")).toBeValid();
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(Object.fromEntries(new FormData(form))).toEqual({ name: "Ada", languages: "tr" });
  });

  it("shows errors that come from outside", () => {
    const errors = { name: "Bu ad alınmış." };
    const form = (now?: FormErrors) => (
      <Form errors={now}>{({ error }) => <TextField label="Ad" name="name" error={error("name")} />}</Form>
    );
    const { rerender } = render(form());
    expect(screen.getByRole("textbox")).toBeValid();
    rerender(form(errors));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Bu ad alınmış.");
  });

  it("says so when sending fails, keeps what was typed and can be tried again", async () => {
    const offline = new TypeError("Failed to fetch");
    // every browser has it, jsdom does not
    const reported = vi.fn();
    vi.stubGlobal("reportError", reported);
    const onSubmit = vi.fn().mockRejectedValueOnce(offline).mockResolvedValueOnce(undefined);
    render(
      <Form onSubmit={onSubmit}>
        <TextField label="Ad" name="name" />
        <Button type="submit">Gönder</Button>
      </Form>,
    );
    await userEvent.type(screen.getByRole("textbox"), "Ada");
    await send();
    expect(await screen.findByRole("alert")).toHaveTextContent("That did not work. Try again.");
    expect(screen.getByRole("textbox")).toHaveValue("Ada");
    expect(reported).toHaveBeenCalledExactlyOnceWith(offline);
    await send();
    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("That did not work. Try again.")).not.toBeInTheDocument();
  });

  it("takes other words for a failed send, made from the error", async () => {
    vi.stubGlobal("reportError", vi.fn());
    render(
      <Form
        onSubmit={() => {
          throw new Error("çevrimdışı");
        }}
        failedLabel={(error) => `Gönderilemedi: ${(error as Error).message}`}
      >
        <Button type="submit">Gönder</Button>
      </Form>,
    );
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent("Gönderilemedi: çevrimdışı");
  });

  it.each([
    ["checkbox", Checkbox],
    ["switch", Switch],
  ] as const)("says why an empty required %s holds the form back", async (role, Part) => {
    const onSubmit = vi.fn();
    render(
      <Form onSubmit={onSubmit} messageFor={() => "Şartları kabul et."}>
        {({ error }) => (
          <>
            <Part label="Kabul ediyorum" name="terms" required error={error("terms")} />
            <Button type="submit">Gönder</Button>
          </>
        )}
      </Form>,
    );
    await send();
    const box = screen.getByRole(role, { name: "Kabul ediyorum" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Şartları kabul et.")).toBeVisible();
    expect(box).toHaveAccessibleDescription("Şartları kabul et.");
    expect(box).toHaveAttribute("aria-invalid", "true");
    await userEvent.click(box);
    await waitFor(() => expect(screen.queryByText("Şartları kabul et.")).not.toBeInTheDocument());
    expect(box).toHaveAttribute("aria-checked", "true");
    await send();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
