import { defineConfig } from "@playwright/test";

// Every checkout gets a port of its own, so several can test at the same time.
const hash = [...process.cwd().toLowerCase()].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 10_000, 0);
const port = Number(process.env.E2E_PORT ?? 20_000 + hash);
const url = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 2,
  reporter: "list",
  use: { baseURL: url, browserName: "chromium", trace: "retain-on-failure" },
  projects: [
    { name: "phone", testMatch: "pages.spec.ts", use: { viewport: { width: 390, height: 844 } } },
    { name: "desktop", testMatch: "pages.spec.ts", use: { viewport: { width: 1440, height: 900 } } },
    { name: "parts", testIgnore: "pages.spec.ts", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npx vite build --mode e2e && npx vite preview --mode e2e --host 127.0.0.1 --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
