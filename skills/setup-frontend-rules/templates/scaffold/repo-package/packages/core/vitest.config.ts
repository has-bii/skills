// frontend-rules: vitest-config-core v1
import { sharedTestConfig } from "{{scope}}/config-vitest/vitest.shared"
import { defineConfig, mergeConfig } from "vitest/config"

export default mergeConfig(
  sharedTestConfig,
  defineConfig({ test: { setupFiles: ["./src/testing/setup-tests.ts"] } }),
)
