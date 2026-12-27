import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Button } from "../src/ui/button";
import { Sheet } from "../src/ui/sheet";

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
