// frontend-rules: submit-button v1
import { useStore } from "@tanstack/react-form"
import { useFormContext } from "{{ui}}/components/form/form-hook"
import { Button } from "{{ui}}/components/ui/button"
import { Spinner } from "{{ui}}/components/ui/spinner"

type SubmitButtonProps = {
  label: string
}

export function SubmitButton({ label }: SubmitButtonProps) {
  const form = useFormContext()
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  const canSubmit = useStore(form.store, (state) => state.canSubmit)

  return (
    <Button type="submit" disabled={!canSubmit || isSubmitting}>
      {isSubmitting && <Spinner />}
      {label}
    </Button>
  )
}
