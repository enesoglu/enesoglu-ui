import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { renderData } from "../scripts/build-address-logo.mjs";

const root = resolve(import.meta.dirname, "..");

describe("address logo data", () => {
  it("is up to date with src/brand/logo/*.svg", () => {
    const generated = renderData();
    const committed = readFileSync(resolve(root, "src/brand/address-logo-data.ts"), "utf8");
    expect(committed.replaceAll("\r\n", "\n")).toBe(generated);
  });
});
