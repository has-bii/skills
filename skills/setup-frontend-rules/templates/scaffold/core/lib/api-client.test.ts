// frontend-rules: api-client-test v1
import { HttpResponse, http } from "msw"
import { afterEach, describe, expect, it, vi } from "vitest"
import { api, onUnauthorized } from "{{shared}}/lib/api-client"
import { isApiError } from "{{shared}}/lib/api-error"
import { API_URL, server } from "{{shared}}/testing/server"

describe("onUnauthorized", () => {
  afterEach(() => onUnauthorized(() => {}))

  it("calls the registered handler when a request gets a 401", async () => {
    const handler = vi.fn()
    onUnauthorized(handler)
    server.use(
      http.get(`${API_URL}/probe`, () =>
        HttpResponse.json(
          { code: "unauthenticated", title: "Signed out", message: "Sign in again." },
          { status: 401 },
        ),
      ),
    )

    const error = await api.get("/probe").catch((caught: unknown) => caught)

    expect(handler).toHaveBeenCalledTimes(1)
    expect(isApiError(error) && error.status).toBe(401)
  })

  it("leaves the handler alone for other errors", async () => {
    const handler = vi.fn()
    onUnauthorized(handler)
    server.use(http.get(`${API_URL}/probe`, () => HttpResponse.json({}, { status: 403 })))

    await api.get("/probe").catch(() => {})

    expect(handler).not.toHaveBeenCalled()
  })
})
