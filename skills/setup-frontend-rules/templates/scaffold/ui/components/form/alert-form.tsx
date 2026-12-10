// frontend-rules: alert-form v2
import { useStore } from "@tanstack/react-form"
import { useFormContext } from "{{ui}}/components/form/form-context"
import { Alert, AlertDescription, AlertTitle } from "{{primitives}}/alert"

type FormLevelError = {
  title: string
  message: string
}

const isFormLevelError = (error: unknown): error is FormLevelError =>
  typeof error === "object" && error !== null && "title" in error && "message" in error

/** Shows the form-level server error that `toFormError` put on the form. */
export function AlertForm() {
  const form = useFormContext()
  const error = useStore(form.store, (state) => state.errorMap.onSubmit)

  if (!isFormLevelError(error)) return null

  return (
    <Alert variant="destructive">
      <AlertTitle>{error.title}</AlertTitle>
      <AlertDescription>{error.message}</AlertDescription>
    </Alert>
  )
}
