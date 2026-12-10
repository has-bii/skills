// frontend-rules: form-hook v1
import { createFormHook, createFormHookContexts } from "@tanstack/react-form"
import { AlertForm } from "{{ui}}/components/form/alert-form"
import { Form } from "{{ui}}/components/form/form"
import { PasswordField } from "{{ui}}/components/form/password-field"
import { SelectField } from "{{ui}}/components/form/select-field"
import { SubmitButton } from "{{ui}}/components/form/submit-button"
import { TextField } from "{{ui}}/components/form/text-field"

export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  // biome-ignore lint/style/useNamingConvention: TanStack Form renders these as JSX, so they are PascalCase
  fieldComponents: { TextField, PasswordField, SelectField },
  // biome-ignore lint/style/useNamingConvention: TanStack Form renders these as JSX, so they are PascalCase
  formComponents: { Form, SubmitButton, AlertForm },
})
