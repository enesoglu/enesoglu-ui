import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "../src/ui/alert";

describe("Alert", () => {
  it("is silent when the page opens with it", () => {
    render(<Alert title="Fiyatlar değişiyor">Ocakta</Alert>);
    expect(screen.getByText("Ocakta")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it.each([
    ["info", "status"],
    ["error", "alert"],
  ] as const)("announces %s as %s, without the buttons", (kind, role) => {
    render(<Alert kind={kind} announce title="Mesaj" action={<button>Yap</button>} onDismiss={() => {}} />);
    const region = screen.getByRole(role);
    expect(region).toHaveTextContent("Mesaj");
    expect(within(region).queryByRole("button")).not.toBeInTheDocument();
  });

  it("closes with a cross whose name can be translated", async () => {
    const onDismiss = vi.fn();
    render(<Alert title="Mesaj" onDismiss={onDismiss} dismissLabel="Mesajı kapat" />);
    await userEvent.click(screen.getByRole("button", { name: "Mesajı kapat" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
