// frontend-rules: form-hook v2
import { createFormHook } from "@tanstack/react-form"
import { AlertForm } from "{{ui}}/components/form/alert-form"
import { Form } from "{{ui}}/components/form/form"
import { fieldContext, formContext } from "{{ui}}/components/form/form-context"
import { PasswordField } from "{{ui}}/components/form/password-field"
import { SelectField } from "{{ui}}/components/form/select-field"
import { SubmitButton } from "{{ui}}/components/form/submit-button"
import { TextField } from "{{ui}}/components/form/text-field"

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  // biome-ignore lint/style/useNamingConvention: TanStack Form renders these as JSX, so they are PascalCase
  fieldComponents: { TextField, PasswordField, SelectField },
  // biome-ignore lint/style/useNamingConvention: TanStack Form renders these as JSX, so they are PascalCase
  formComponents: { Form, SubmitButton, AlertForm },
})
