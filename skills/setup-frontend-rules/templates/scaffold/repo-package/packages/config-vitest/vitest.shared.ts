// frontend-rules: vitest-shared v1
import { defineConfig } from "vitest/config"

/** Settings every package's vitest.config.ts merges with its own `setupFiles`. */
export const sharedTestConfig = defineConfig({
  test: {
    environment: "jsdom",
    globals: false,
    exclude: ["**/node_modules/**", "**/e2e/**"],
  },
})
