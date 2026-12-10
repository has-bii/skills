// frontend-rules: auth-test v2
import { QueryClient } from "@tanstack/react-query"
import { HttpResponse, http } from "msw"
import { afterEach, describe, expect, it, vi } from "vitest"
import { api, onUnauthorized } from "{{shared}}/lib/api-client"
import { API_URL, server } from "{{shared}}/testing/server"
import { registerAuthHandlers, SIGN_IN_PATH } from "@/setup/auth"

describe("registerAuthHandlers", () => {
  afterEach(() => onUnauthorized(() => {}))

  it("clears the query cache and navigates to sign-in on a 401", async () => {
    const queryClient = new QueryClient()
    queryClient.setQueryData(["me"], { id: "1" })
    const router = { navigate: vi.fn() }
    registerAuthHandlers(queryClient, router)
    server.use(http.get(`${API_URL}/probe`, () => HttpResponse.json({}, { status: 401 })))

    await api.get("/probe").catch(() => {})

    expect(queryClient.getQueryData(["me"])).toBeUndefined()
    expect(router.navigate).toHaveBeenCalledWith({ to: SIGN_IN_PATH })
  })
})
