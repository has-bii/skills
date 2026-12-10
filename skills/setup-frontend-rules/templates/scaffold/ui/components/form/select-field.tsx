// frontend-rules: select-field v1
import { useStore } from "@tanstack/react-form"
import { errorText } from "{{ui}}/components/form/error-text"
import { useFieldContext, useFormContext } from "{{ui}}/components/form/form-hook"
import { Field, FieldDescription, FieldError, FieldLabel } from "{{ui}}/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "{{ui}}/components/ui/select"

type SelectFieldProps<T extends string> = {
  items: { value: T; label: string }[]
  label?: string
  description?: string
  placeholder?: string
  showAsterisk?: boolean
}

export function SelectField<T extends string>({
  items,
  label,
  description,
  placeholder,
  showAsterisk = false,
}: SelectFieldProps<T>) {
  const field = useFieldContext<T>()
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
      <Select
<!-- if polymorphism=render -->
        items={items}
        value={field.state.value}
        onValueChange={(value) => value !== null && field.handleChange(value)}
<!-- end -->
<!-- if polymorphism=asChild -->
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value as T)}
<!-- end -->
        onOpenChange={(open) => !open && field.handleBlur()}
        disabled={isSubmitting}
      >
        <SelectTrigger id={field.name} aria-invalid={isInvalid || undefined} className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isInvalid ? (
        <FieldError>{errorText(field.state.meta.errors)}</FieldError>
      ) : (
        description && <FieldDescription>{description}</FieldDescription>
      )}
    </Field>
  )
}
