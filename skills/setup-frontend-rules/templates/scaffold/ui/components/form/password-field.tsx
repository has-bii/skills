// frontend-rules: password-field v1
<!-- if iconLib=lucide-react -->
import { EyeIcon, EyeOffIcon } from "lucide-react"
<!-- end -->
<!-- if iconLib=@tabler/icons-react -->
import { IconEye as EyeIcon, IconEyeOff as EyeOffIcon } from "@tabler/icons-react"
<!-- end -->
import { useStore } from "@tanstack/react-form"
import type { ComponentProps } from "react"
import { useState } from "react"
import { errorText } from "{{ui}}/components/form/error-text"
import { useFieldContext, useFormContext } from "{{ui}}/components/form/form-hook"
import { Field, FieldDescription, FieldError, FieldLabel } from "{{ui}}/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "{{ui}}/components/ui/input-group"

type PasswordFieldProps = Omit<
  ComponentProps<typeof InputGroupInput>,
  "name" | "value" | "type" | "onChange" | "onBlur"
> & {
  label?: string
  description?: string
  showAsterisk?: boolean
}

export function PasswordField({ label, description, showAsterisk = false, ...props }: PasswordFieldProps) {
  const field = useFieldContext<string>()
  const form = useFormContext()
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  const [visible, setVisible] = useState(false)
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid || undefined} data-disabled={isSubmitting || undefined}>
      {label && (
        <FieldLabel htmlFor={field.name}>
          {label}
          {showAsterisk && <span aria-hidden="true">*</span>}
        </FieldLabel>
      )}
      <InputGroup>
        <InputGroupInput
          {...props}
          id={field.name}
          name={field.name}
          type={visible ? "text" : "password"}
          value={field.state.value}
          disabled={isSubmitting || props.disabled}
          aria-invalid={isInvalid || undefined}
          onBlur={field.handleBlur}
          onChange={(event) => field.handleChange(event.target.value)}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            disabled={isSubmitting}
            onClick={() => setVisible((value) => !value)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {isInvalid ? (
        <FieldError>{errorText(field.state.meta.errors)}</FieldError>
      ) : (
        description && <FieldDescription>{description}</FieldDescription>
      )}
    </Field>
  )
}
