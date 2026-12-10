// frontend-rules: vitest-config-feature v1
import { sharedTestConfig } from "{{scope}}/config-vitest/vitest.shared"
import { defineConfig, mergeConfig } from "vitest/config"

export default mergeConfig(
  sharedTestConfig,
  defineConfig({ test: { setupFiles: ["{{scope}}/core/testing/setup-tests"] } }),
)
