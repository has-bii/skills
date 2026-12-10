// frontend-rules: submit-button v2
import { useStore } from "@tanstack/react-form"
import { useFormContext } from "{{ui}}/components/form/form-context"
import { Button } from "{{primitives}}/button"
import { Spinner } from "{{primitives}}/spinner"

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
