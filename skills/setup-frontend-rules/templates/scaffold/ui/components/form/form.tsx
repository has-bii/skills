// frontend-rules: form v2
import type { ComponentProps } from "react"
import { useFormContext } from "{{ui}}/components/form/form-context"

type FormProps = Omit<ComponentProps<"form">, "onSubmit" | "noValidate">

export function Form(props: FormProps) {
  const form = useFormContext()

  return (
    <form
      {...props}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        void form.handleSubmit()
      }}
    />
  )
}
