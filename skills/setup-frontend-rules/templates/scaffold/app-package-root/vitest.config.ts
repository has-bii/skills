// frontend-rules: vitest-config-app v1
import { sharedTestConfig } from "{{scope}}/config-vitest/vitest.shared"
import { defineConfig, mergeConfig } from "vitest/config"
import viteConfig from "./vite.config"

// Keeps the app's Vite plugins; Vitest ignores vite.config.ts once this file exists.
export default mergeConfig(
  mergeConfig(viteConfig, sharedTestConfig),
  defineConfig({ test: { setupFiles: ["./src/testing/setup-tests.ts"] } }),
)
