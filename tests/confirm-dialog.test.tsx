import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../src/ui/button";
import { ConfirmDialog } from "../src/ui/confirm-dialog";

const setup = (props: Partial<Parameters<typeof ConfirmDialog>[0]> = {}) => {
  const onConfirm = vi.fn();
  render(
    <ConfirmDialog
      trigger={<Button>Sil</Button>}
      title="Fiş silinsin mi?"
      description="Geri alınamaz."
      confirmLabel="Evet, sil"
      cancelLabel="Vazgeç"
      onConfirm={onConfirm}
      {...props}
    />,
  );
  return onConfirm;
};
const ask = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Sil" }));
  return screen.findByRole("alertdialog", { name: "Fiş silinsin mi?" });
};
const closed = () => waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());

describe("ConfirmDialog", () => {
  it("does it once and closes", async () => {
    const onConfirm = setup();
    expect(await ask()).toHaveAccessibleDescription("Geri alınamaz.");
    await userEvent.click(screen.getByRole("button", { name: "Evet, sil" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await closed();
  });

  it("does nothing when the answer is no", async () => {
    const onConfirm = setup();
    await ask();
    await userEvent.click(screen.getByRole("button", { name: "Vazgeç" }));
    await closed();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("starts on the harmless answer when something is destroyed", async () => {
    setup({ destructive: true });
    await ask();
    await waitFor(() => expect(screen.getByRole("button", { name: "Vazgeç" })).toHaveFocus());
  });

  it("waits for the work and cannot be closed or pressed twice meanwhile", async () => {
    let done = () => {};
    const onConfirm = vi.fn(() => new Promise<void>((resolve) => (done = resolve)));
    setup({ onConfirm });
    await ask();
    const button = screen.getByRole("button", { name: "Evet, sil" });
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Vazgeç" })).toBeDisabled();
    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => done());
    await closed();
  });

  it("says when it failed, tries again and forgets the failure", async () => {
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("ağ yok")).mockResolvedValue(undefined);
    setup({ onConfirm, failedLabel: (error) => `Silinemedi: ${(error as Error).message}` });
    await ask();
    await userEvent.click(screen.getByRole("button", { name: "Evet, sil" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Silinemedi: ağ yok");
    await userEvent.click(screen.getByRole("button", { name: "Evet, sil" }));
    await closed();
    await ask();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("follows the page when controlled", async () => {
    const onOpenChange = vi.fn();
    setup({ trigger: undefined, open: true, onOpenChange });
    await userEvent.click(await screen.findByRole("button", { name: "Vazgeç" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });
});
