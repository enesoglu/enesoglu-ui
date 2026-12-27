import { globSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { componentProps } from "./scripts/component-props.mjs";

export default defineConfig(({ mode }) => ({
  // relative, so the built showcase works in any folder of a static host
  base: "./",
  plugins: [react(), tailwindcss(), componentProps()],
  build: {
    // every component is on the overview, so one file is what we want
    chunkSizeWarningLimit: 4000,
    // the browser tests build into their own folder, with their fixture pages
    ...(mode === "e2e" && {
      outDir: "dist-e2e",
      rolldownOptions: { input: ["index.html", ...globSync("e2e/fixtures/*.html")] },
    }),
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.{ts,tsx,mjs}"],
    setupFiles: ["tests/setup.ts"],
    maxWorkers: 4,
  },
}));
