import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorState } from "../src/ui/error-state";

const again = "Tekrar dene";
const still = "Hâlâ olmuyor";

describe("ErrorState", () => {
  it("reads a failure out, without its button", () => {
    render(<ErrorState title="Yüklenemedi" retryLabel={again} onRetry={() => {}} />);
    const alert = screen.getByRole("alert");
    expect(within(alert).getByRole("heading", { name: "Yüklenemedi" })).toBeInTheDocument();
    expect(within(alert).queryByRole("button")).not.toBeInTheDocument();
  });

  it.each(["resolves", "rejects"])("is busy until the promise %s, then says that it did not help", async (how) => {
    const settle: (() => void)[] = [];
    const onRetry = vi.fn(
      () => new Promise<void>((resolve, reject) => settle.push(how === "resolves" ? resolve : () => reject(new Error()))),
    );
    render(<ErrorState title="Yüklenemedi" retryLabel={again} stillFailing={still} onRetry={onRetry} />);
    const button = screen.getByRole("button", { name: again });
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(still)).not.toBeInTheDocument();

    await act(async () => settle[0]());
    expect(button).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("status")).toHaveTextContent(still);
    expect(button).toHaveFocus();
  });

  it("does not wait for a retry that returns nothing", async () => {
    render(<ErrorState title="Yüklenemedi" retryLabel={again} stillFailing={still} onRetry={() => {}} />);
    await userEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
    expect(screen.queryByText(still)).not.toBeInTheDocument();
  });

  it("follows the caller's retrying", () => {
    const state = (retrying: boolean) => (
      <ErrorState title="Yüklenemedi" stillFailing={still} retrying={retrying} onRetry={() => {}} />
    );
    const { rerender } = render(state(true));
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    rerender(state(false));
    expect(screen.getByText(still)).toBeInTheDocument();
    rerender(state(true));
    expect(screen.queryByText(still)).not.toBeInTheDocument();
  });

  it("shows the address of a missing page and can focus its title", () => {
    render(<ErrorState kind="missing" size="page" focusTitle site="enesoglu.com/" path="yok" title="Sayfa yok" />);
    expect(screen.getByText("yok", { exact: false, selector: "p" })).toHaveTextContent("enesoglu.com/yok");
    expect(screen.getByRole("heading", { level: 1, name: "Sayfa yok" })).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
