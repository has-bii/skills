// frontend-rules: text-field v1
import { useStore } from "@tanstack/react-form"
import type { ComponentProps } from "react"
import { errorText } from "{{ui}}/components/form/error-text"
import { useFieldContext, useFormContext } from "{{ui}}/components/form/form-hook"
import { Field, FieldDescription, FieldError, FieldLabel } from "{{ui}}/components/ui/field"
import { Input } from "{{ui}}/components/ui/input"

type TextFieldProps = Omit<ComponentProps<typeof Input>, "name" | "value" | "onChange" | "onBlur"> & {
  label?: string
  description?: string
  showAsterisk?: boolean
}

export function TextField({ label, description, showAsterisk = false, ...props }: TextFieldProps) {
  const field = useFieldContext<string>()
  const form = useFormContext()
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid || undefined} data-disabled={isSubmitting || undefined}>
      {label && (
        <FieldLabel htmlFor={field.name}>
          {label}
          {showAsterisk && <span aria-hidden="true">*</span>}
        </FieldLabel>
      )}
      <Input
        {...props}
        id={field.name}
        name={field.name}
        value={field.state.value}
        disabled={isSubmitting || props.disabled}
        aria-invalid={isInvalid || undefined}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
      />
      {isInvalid ? (
        <FieldError>{errorText(field.state.meta.errors)}</FieldError>
      ) : (
        description && <FieldDescription>{description}</FieldDescription>
      )}
    </Field>
  )
}
