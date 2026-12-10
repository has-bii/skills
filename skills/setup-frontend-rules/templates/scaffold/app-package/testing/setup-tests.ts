// frontend-rules: app-setup-tests v1
import "{{shared}}/testing/setup-tests"
import { beforeEach } from "vitest"
import { server } from "{{shared}}/testing/server"

// Add every Feature package's default handlers, such as `...authHandlers` from
// "{{scope}}/feature-auth/testing/handlers". A test's own server.use(...) still wins over them.
beforeEach(() => {
  server.use()
})
