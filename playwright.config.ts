import { defineConfig } from "@playwright/test";
import "dotenv/config";

export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  expect: { timeout: 15000 },
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  reporter: [["./utils/evidence.ts"], ["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "https://authorized-partner.vercel.app",
    browserName: "chromium",
    serviceWorkers: "block",
    actionTimeout: 15000,
    navigationTimeout: 45000,
    screenshot: "only-on-failure",
    video: "on",
  },
});
