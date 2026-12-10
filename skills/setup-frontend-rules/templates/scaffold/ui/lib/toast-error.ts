// frontend-rules: toast-error v1
import { toast } from "sonner"
import { toErrorView } from "{{shared}}/lib/api-error"

export const toastError = (error: unknown) => {
  const { title, message } = toErrorView(error)
  toast.error(title, { description: message })
}
