// frontend-rules: error-alert v1
import { Alert, AlertDescription, AlertTitle } from "{{ui}}/components/ui/alert"
import { toErrorView } from "{{shared}}/lib/api-error"

type ErrorAlertProps = {
  error: unknown
}

export function ErrorAlert({ error }: ErrorAlertProps) {
  const { title, message } = toErrorView(error)

  return (
    <Alert variant="destructive">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
