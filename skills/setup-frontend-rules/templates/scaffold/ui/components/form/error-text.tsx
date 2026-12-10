// frontend-rules: error-text v1

type FieldErrorValue = string | { message?: string } | null | undefined

/** The first message among a field's errors: schema issues are objects, server field errors are strings. */
export const errorText = (errors: readonly unknown[]) =>
  // TanStack Form types field errors as unknown[]
  (errors as FieldErrorValue[])
    .map((error) => (typeof error === "string" ? error : error?.message))
    .find(Boolean)
