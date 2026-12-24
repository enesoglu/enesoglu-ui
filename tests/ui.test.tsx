import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { Checkbox } from "../src/ui/checkbox";
import { Dialog } from "../src/ui/dialog";
import { IconButton } from "../src/ui/icon-button";
import { Progress } from "../src/ui/progress";
import { Radio } from "../src/ui/radio";
import { Select } from "../src/ui/select";
import { Sheet } from "../src/ui/sheet";
import { Status } from "../src/ui/status";
import { Switch } from "../src/ui/switch";
import { Tabs } from "../src/ui/tabs";
import { TextField } from "../src/ui/text-field";
import { Textarea } from "../src/ui/textarea";

describe("Button", () => {
  it("keeps a press on a busy button from its clickable parent", async () => {
    const onRow = vi.fn();
    render(
      <div onClick={onRow}>
        <Button busy>Kaydet</Button>
      </div>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onRow).not.toHaveBeenCalled();
    expect(screen.getByRole("button").className).not.toContain("active:scale");
  });

  it("labels itself and defaults to primary", () => {
    render(<Button>Kaydet</Button>);
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button.className).toContain("bg-accent");
    expect(button.className).toContain("rounded-control");
  });

  it.each(["secondary", "quiet", "destructive"] as const)("kind %s has its own look", (kind) => {
    render(<Button kind={kind}>Sil</Button>);
    expect(screen.getByRole("button", { name: "Sil" })).not.toHaveClass("bg-accent");
  });

  it("swaps the label for the hopping dot while busy and ignores presses", async () => {
    const onClick = vi.fn();
    render(
      <Button busy disabled onClick={onClick}>
        Kaydet
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByText("Kaydet")).toHaveClass("sr-only");
    expect(button.querySelector(".enesoglu-hop")).toBeInTheDocument();
  });

  it("passes its ref and disabled on to the element", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} disabled>
        Kaydet
      </Button>,
    );
    expect(ref.current).toBe(screen.getByRole("button"));
    expect(ref.current).toBeDisabled();
  });
});

describe("IconButton", () => {
  it("is a named button that does not submit by default", () => {
    render(<IconButton aria-label="Ekle">+</IconButton>);
    expect(screen.getByRole("button", { name: "Ekle" })).toHaveAttribute("type", "button");
  });
});

describe("TextField", () => {
  it("focuses the field when its label is pressed, without an id", async () => {
    render(<TextField label="Ad" />);
    await userEvent.click(screen.getByText("Ad"));
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("wires the label, the hint and the placeholder", () => {
    render(
      <TextField id="eposta" label="E-posta" hint="Size ulaşmamız için." placeholder="ad@site.com" />,
    );
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAttribute("placeholder", "ad@site.com");
    expect(input).toHaveAccessibleDescription("Size ulaşmamız için.");
  });

  it("marks the field invalid and speaks the error", () => {
    render(<TextField id="eposta" label="E-posta" error="Bu e-posta yazılmış." />);
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAccessibleDescription("Bu e-posta yazılmış.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("data-invalid");
  });

  it.each([false, null, ""])("stays valid and keeps its hint when error is %j", (error) => {
    render(<TextField label="Ad" hint="Kısa tut." error={error} />);
    const input = screen.getByLabelText("Ad");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("data-invalid");
    expect(input).toHaveAccessibleDescription("Kısa tut.");
  });

  it("keeps the caller's description beside the hint", () => {
    render(
      <>
        <p id="extra">En çok 20 harf.</p>
        <TextField label="Ad" hint="Kısa tut." aria-describedby="extra" />
      </>,
    );
    expect(screen.getByLabelText("Ad")).toHaveAccessibleDescription(/En çok 20 harf\./);
    expect(screen.getByLabelText("Ad")).toHaveAccessibleDescription(/Kısa tut\./);
  });

  it("takes typing", async () => {
    render(<TextField id="ad" label="Ad" />);
    await userEvent.type(screen.getByLabelText("Ad"), "enesoglu");
    expect(screen.getByLabelText("Ad")).toHaveValue("enesoglu");
  });
});

describe("Textarea", () => {
  it("is a labelled multiline field", () => {
    render(<Textarea id="not" label="Not" hint="Kısa tut." />);
    const field = screen.getByLabelText("Not");
    expect(field.tagName).toBe("TEXTAREA");
    expect(field).toHaveAccessibleDescription("Kısa tut.");
  });

  it.each([false, null, ""])("stays valid and keeps its hint when error is %j", (error) => {
    render(<Textarea label="Not" hint="Kısa tut." error={error} />);
    expect(screen.getByLabelText("Not")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Not")).toHaveAccessibleDescription("Kısa tut.");
  });
});

describe("Select", () => {
  it("shows the label and the placeholder, then picks a value", async () => {
    render(
      <Select
        id="ay"
        label="Ay"
        placeholder="Bir ay seç"
        options={[
          { value: "ocak", label: "Ocak" },
          { value: "subat", label: "Şubat" },
        ]}
      />,
    );
    const trigger = screen.getByRole("combobox", { name: "Ay" });
    expect(trigger).toHaveTextContent("Bir ay seç");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "Şubat" }));
    expect(trigger).toHaveTextContent("Şubat");
  });

  it("is named by its label without an id and shows its error", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Select ref={ref} label="Ay" hint="İpucu" error="Bir ay seç." disabled options={[]} />);
    const trigger = screen.getByRole("combobox", { name: "Ay" });
    expect(ref.current).toBe(trigger);
    expect(trigger).toBeDisabled();
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Bir ay seç.");
  });
});

describe("Checkbox", () => {
  it("toggles on click and through the label", async () => {
    render(<Checkbox id="haber" label="Bana haber gönder" />);
    const box = screen.getByRole("checkbox", { name: "Bana haber gönder" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await userEvent.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByText("Bana haber gönder"));
    expect(box).toHaveAttribute("aria-checked", "false");
  });

  it("takes its name from aria-label when there are no words", () => {
    render(<Checkbox aria-label="Satırı seç" />);
    expect(screen.getByRole("checkbox", { name: "Satırı seç" })).toBeInTheDocument();
  });

  it("carries a name for forms", () => {
    const { container } = render(<Checkbox name="haber" label="Bana haber gönder" />);
    expect(container.querySelector('input[type="checkbox"][name="haber"]')).toBeInTheDocument();
  });
});

describe("Radio", () => {
  it("picks one choice of a group", async () => {
    render(
      <Radio
        aria-label="Plan"
        options={[
          { value: "aylik", label: "Aylık" },
          { value: "yillik", label: "Yıllık" },
        ]}
      />,
    );
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group).toBeInTheDocument();
    const monthly = screen.getByRole("radio", { name: "Aylık" });
    await userEvent.click(monthly);
    expect(monthly).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Yıllık" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("Switch", () => {
  it("switches on a press of the row", async () => {
    render(<Switch id="koyu" label="Koyu tema" />);
    const control = screen.getByRole("switch", { name: "Koyu tema" });
    expect(control).toHaveAttribute("aria-checked", "false");
    await userEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByText("Koyu tema"));
    expect(control).toHaveAttribute("aria-checked", "false");
  });
});

describe("Tabs", () => {
  it("marks the current tab and shows its panel", async () => {
    render(
      <Tabs
        items={[
          { value: "acik", label: "Açık", content: "Açık işler" },
          { value: "kapali", label: "Kapalı", content: "Kapanan işler" },
        ]}
      />,
    );
    const list = screen.getByRole("tablist", { name: "Tabs" });
    expect(list).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Açık", selected: true })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Açık işler");
    await userEvent.click(screen.getByRole("tab", { name: "Kapalı" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Kapanan işler");
  });
});

describe("Status", () => {
  it("pairs an accent dot with words", () => {
    render(<Status kind="ok">Kaydedildi</Status>);
    expect(screen.getByText("Kaydedildi")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("pairs an alert with error words", () => {
    render(<Status kind="error">Bağlantı koptu</Status>);
    expect(screen.getByRole("alert")).toHaveTextContent("Bağlantı koptu");
  });
});

describe("Progress", () => {
  it("fills to the value", () => {
    render(<Progress value={64} aria-label="Yükleme" />);
    const bar = screen.getByRole("progressbar", { name: "Yükleme" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
  });
});

describe("Dialog", () => {
  it("opens from the trigger, names itself and closes on escape", async () => {
    render(
      <Dialog
        trigger={<Button kind="secondary">Sil</Button>}
        title="İş silinsin mi?"
        description="Bu geri alınamaz."
      >
        <Button kind="destructive">Sil</Button>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sil" }));
    const dialog = await waitFor(() => screen.getByRole("dialog", { name: "İş silinsin mi?" }));
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Bu geri alınamaz.")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("Sheet", () => {
  it("rises from the bottom edge with its title", async () => {
    render(
      <Sheet trigger={<Button kind="secondary">Filtre</Button>} title="Filtrele" description="Tarihe göre.">
        <Button>Uygula</Button>
      </Sheet>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Filtre" }));
    await waitFor(() => expect(screen.getByRole("dialog", { name: "Filtrele" })).toBeInTheDocument());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});
