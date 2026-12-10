// frontend-rules: api-error v1

const FALLBACK_TITLE = "Something went wrong"
const FALLBACK_MESSAGE = "Try again in a moment."

type ApiErrorFields = {
  status: number
  code: string
  title: string
  message: string
  details?: Record<string, string>
}

/** A failed request: the server's error body, or a client-side stand-in when no response arrived (status 0). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly title: string
  readonly details?: Record<string, string>

  constructor(fields: ApiErrorFields) {
    super(fields.message)
    this.name = "ApiError"
    this.status = fields.status
    this.code = fields.code
    this.title = fields.title
    this.details = fields.details
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError

export const toErrorView = (error: unknown) =>
  isApiError(error)
    ? { title: error.title || FALLBACK_TITLE, message: error.message || FALLBACK_MESSAGE }
    : { title: FALLBACK_TITLE, message: FALLBACK_MESSAGE }

export const toFormError = (error: unknown) => ({
  form: toErrorView(error),
  fields: isApiError(error) ? (error.details ?? {}) : {},
})
