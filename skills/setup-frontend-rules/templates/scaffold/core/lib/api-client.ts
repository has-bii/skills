// frontend-rules: api-client v1
import axios from "axios"
import { ApiError } from "{{shared}}/lib/api-error"

type ErrorBody = {
  code?: string
  title?: string
  message?: string
  details?: Record<string, string>
}

let unauthorizedHandler: (() => void) | undefined

/** Registers the App layer's 401 handler: it clears the query cache and navigates to sign-in. */
export const onUnauthorized = (handler: () => void) => {
  unauthorizedHandler = handler
}

export const api = axios.create({
  // biome-ignore lint/style/useNamingConvention: axios option name
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

api.interceptors.response.use(
  (response) => response.data,
  (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.response) {
      return Promise.reject(new ApiError({ status: 0, code: "network_error", title: "", message: "" }))
    }
    const { status, data } = error.response
    const body: ErrorBody = typeof data === "object" && data !== null ? data : {}
    if (status === 401) unauthorizedHandler?.()
    return Promise.reject(
      new ApiError({
        status,
        code: body.code ?? "http_error",
        title: body.title ?? "",
        message: body.message ?? "",
        details: body.details,
      }),
    )
  },
)
