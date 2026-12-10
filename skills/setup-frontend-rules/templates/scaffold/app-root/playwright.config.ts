// frontend-rules: playwright-config v1
import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  use: {
    // biome-ignore lint/style/useNamingConvention: Playwright option name
    baseURL: "{{e2eBaseUrl}}",
    trace: "on-first-retry",
  },
  retries: process.env.CI ? 2 : 0,
  projects: [
    { name: "setup", testMatch: /.*\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], storageState: "e2e/.auth/user.json" },
      dependencies: ["setup"],
    },
  ],
})
