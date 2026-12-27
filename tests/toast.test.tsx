import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast, Toaster } from "../src/ui/toast";

beforeEach(() => {
  render(<Toaster label="Bildirimler" closeLabel="Kapat" data-app="cv" />);
});
afterEach(() => {
  vi.useRealTimers();
  act(() => toast.close());
});

const region = () => screen.getByRole("region", { name: "Bildirimler" });
const shown = (name: string) => within(region()).queryByRole("dialog", { name });

describe("toast", () => {
  it("appears from outside React, in the named live region with the app colour", () => {
    act(() => void toast.add({ title: "Kaydedildi", description: "Kasım" }));
    expect(shown("Kaydedildi")).toHaveAccessibleDescription("Kasım");
    expect(region()).toHaveAttribute("aria-live", "polite");
    expect(region()).toHaveAttribute("data-app", "cv");
  });

  it("does its action once and closes", async () => {
    const onClick = vi.fn();
    const onClose = vi.fn();
    act(() => void toast.add({ title: "Silindi", action: { label: "Geri al", onClick }, onClose }));
    await userEvent.click(screen.getByRole("button", { name: "Geri al" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(shown("Silindi")).not.toBeInTheDocument());
  });

  it("closes with its cross", async () => {
    act(() => void toast.add({ title: "Kaydedildi" }));
    await userEvent.click(screen.getByRole("button", { name: "Kapat" }));
    await waitFor(() => expect(shown("Kaydedildi")).not.toBeInTheDocument());
  });

  it("leaves after 5 seconds, 10 with an action, and an error stays", async () => {
    vi.useFakeTimers();
    act(() => {
      toast.add({ title: "Kısa" });
      toast.add({ title: "Uzun", action: { label: "Geri al", onClick: () => {} } });
      toast.add({ title: "Hata", kind: "error" });
    });
    await act(() => vi.advanceTimersByTimeAsync(5_500));
    expect(shown("Kısa")).not.toBeInTheDocument();
    expect(shown("Uzun")).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(5_000));
    expect(shown("Uzun")).not.toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(shown("Hata")).toBeInTheDocument();
  });

  it("follows a promise in one toast and forgets the old words", async () => {
    let done: (count: number) => void = () => {};
    const work = new Promise<number>((resolve) => (done = resolve));
    act(
      () =>
        void toast.promise(work, {
          busy: { title: "Aktarılıyor", description: "Biraz sürer" },
          ok: (count) => ({ title: `${count} fiş aktarıldı` }),
          error: { title: "Olmadı" },
        }),
    );
    expect(shown("Aktarılıyor")).toBeInTheDocument();
    await act(async () => done(24));
    expect(shown("24 fiş aktarıldı")).toBeInTheDocument();
    expect(screen.queryByText("Biraz sürer")).not.toBeInTheDocument();
    expect(within(region()).getAllByRole("dialog")).toHaveLength(1);
  });

  it("turns into an error when the promise fails, and passes the failure on", async () => {
    const failure = new Error("ağ yok");
    let result: Promise<never> | undefined;
    await act(async () => {
      result = toast.promise(Promise.reject(failure), {
        busy: { title: "Aktarılıyor" },
        ok: { title: "Bitti" },
        error: (error) => ({ title: "Olmadı", description: (error as Error).message }),
      });
      await result.catch(() => {});
    });
    expect(shown("Olmadı")).toHaveAccessibleDescription("ağ yok");
    await expect(result).rejects.toBe(failure);
  });
});
