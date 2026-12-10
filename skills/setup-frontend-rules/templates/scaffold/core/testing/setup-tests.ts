// frontend-rules: setup-tests v1
import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterAll, afterEach, beforeAll } from "vitest"
import { server } from "{{shared}}/testing/server"

// Browser APIs jsdom lacks that Radix and Base UI need.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}
Element.prototype.getAnimations ??= () => []

<!-- if msw3=yes -->
beforeAll(() => server.listen({ onUnhandledFrame: "error" }))
<!-- end -->
<!-- if msw3=no -->
beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
<!-- end -->
afterEach(() => {
  cleanup()
  server.resetHandlers()
  // call reset() on every store that holds user-specific state
})
afterAll(() => server.close())
