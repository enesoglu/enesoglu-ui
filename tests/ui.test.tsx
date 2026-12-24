import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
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
  it("labels itself and defaults to primary", () => {
    render(<Button>Kaydet</Button>);
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button.className).toContain("bg-accent");
    expect(button.className).toContain("rounded-control");
  });

  it.each(["secondary", "quiet", "destructive"] as const)("kind %s has its own look", (kind) => {
    render(<Button kind={kind}>Sil</Button>);
    expect(screen.getByRole("button", { name: "Sil" }).className).not.toContain("bg-accent ");
  });

  it("swaps the label for the hopping dot while busy", () => {
    render(<Button busy>Kaydet</Button>);
    const button = screen.getByRole("button", { name: "Kaydet" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    expect(screen.getByText("Kaydet")).toHaveClass("sr-only");
    expect(button.querySelector(".enesoglu-hop")).toBeInTheDocument();
  });

  it("rests at 40 % when disabled", () => {
    render(<Button disabled>Kaydet</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("button").className).toContain("opacity-40");
  });
});

describe("IconButton", () => {
  it("is a square quiet button by default", () => {
    render(<IconButton aria-label="Ekle">+</IconButton>);
    const button = screen.getByRole("button", { name: "Ekle" });
    expect(button.className).toContain("size-15");
    expect(button.className).toContain("rounded-control");
  });
});

describe("TextField", () => {
  it("wires the label, the hint and the placeholder", () => {
    render(
      <TextField id="eposta" label="E-posta" hint="Size ulaşmamız için." placeholder="ad@site.com" />,
    );
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAttribute("placeholder", "ad@site.com");
    expect(input).toHaveAccessibleDescription("Size ulaşmamız için.");
  });

  it("turns the border to the error colour and speaks the error", () => {
    render(<TextField id="eposta" label="E-posta" error="Bu e-posta yazılmış." />);
    const input = screen.getByLabelText("E-posta");
    expect(input).toHaveAccessibleDescription("Bu e-posta yazılmış.");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.className).toContain("border-error");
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
    expect(screen.getByText("Kaydedildi").className).toContain("text-ink");
  });

  it("pairs an alert with error words", () => {
    render(<Status kind="error">Bağlantı koptu</Status>);
    const status = screen.getByText("Bağlantı koptu");
    expect(status.className).toContain("text-error");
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
