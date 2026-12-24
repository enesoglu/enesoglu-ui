import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../src/ui/button";
import { Dialog } from "../src/ui/dialog";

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
