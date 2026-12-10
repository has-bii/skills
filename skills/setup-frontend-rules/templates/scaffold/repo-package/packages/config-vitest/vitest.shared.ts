// frontend-rules: vitest-shared v2
import { defineConfig } from "vitest/config"

/** Settings every package's vitest.config.ts merges with its own `setupFiles`. */
export const sharedTestConfig = defineConfig({
  // Resolves the `@/features/*` alias from each file's own tsconfig.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    globals: false,
    exclude: ["**/node_modules/**", "**/e2e/**"],
  },
})
