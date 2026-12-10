// frontend-rules: form-kit-test v2
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { ApiError, toFormError } from "{{shared}}/lib/api-error"
import { useAppForm } from "{{ui}}/components/form/form-hook"

type KitFormProps = {
  onSubmit?: () => Promise<unknown>
  canSubmitWhenInvalid?: boolean
}

const nameValidators = {
  onBlur: ({ value }: { value: string }) => (value ? undefined : "Name is required"),
}

function KitForm({ onSubmit = async () => undefined, canSubmitWhenInvalid }: KitFormProps) {
  const form = useAppForm({
    defaultValues: { name: "" },
    canSubmitWhenInvalid,
    validators: { onSubmitAsync: () => onSubmit() },
  })

  return (
    <form.AppForm>
      <form.Form>
        <form.AlertForm />
        <form.AppField
          name="name"
          validators={nameValidators}
          children={(field) => <field.TextField label="Name" />}
        />
        <form.SubmitButton label="Save" />
      </form.Form>
    </form.AppForm>
  )
}

describe("form kit", () => {
  it("shows a field error only after the field is touched", async () => {
    const user = userEvent.setup()
    render(<KitForm />)

    expect(screen.queryByText("Name is required")).not.toBeInTheDocument()
    await user.click(screen.getByLabelText("Name"))
    await user.tab()

    expect(await screen.findByText("Name is required")).toBeInTheDocument()
  })

  it("disables the field and the submit button while submitting", async () => {
    const user = userEvent.setup()
    let finish = () => {}
    render(
      <KitForm
        onSubmit={() =>
          new Promise<void>((resolve) => {
            finish = resolve
          })
        }
      />,
    )

    await user.type(screen.getByLabelText("Name"), "Ada")
    await user.click(screen.getByRole("button", { name: /save/i }))

    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled()
    expect(screen.getByLabelText("Name")).toBeDisabled()
    finish()
    expect(await screen.findByRole("button", { name: /save/i })).toBeEnabled()
  })

  it("disables the submit button while submitting even when canSubmit stays true", async () => {
    const user = userEvent.setup()
    let finish = () => {}
    // canSubmitWhenInvalid keeps canSubmit true while submitting, so only
    // SubmitButton's own isSubmitting guard can disable the button here.
    render(
      <KitForm
        canSubmitWhenInvalid
        onSubmit={() =>
          new Promise<void>((resolve) => {
            finish = resolve
          })
        }
      />,
    )

    await user.type(screen.getByLabelText("Name"), "Ada")
    await user.click(screen.getByRole("button", { name: /save/i }))

    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled()
    finish()
    expect(await screen.findByRole("button", { name: /save/i })).toBeEnabled()
  })

  it("shows a server error in AlertForm and on its field", async () => {
    const user = userEvent.setup()
    const serverError = new ApiError({
      status: 422,
      code: "validation",
      title: "Invalid name",
      message: "Check the fields.",
      details: { name: "Name already taken" },
    })
    render(<KitForm onSubmit={async () => toFormError(serverError)} />)

    await user.type(screen.getByLabelText("Name"), "Ada")
    await user.click(screen.getByRole("button", { name: /save/i }))

    expect(await screen.findByText("Invalid name")).toBeInTheDocument()
    expect(screen.getByText("Check the fields.")).toBeInTheDocument()
    expect(screen.getByText("Name already taken")).toBeInTheDocument()
  })
})
