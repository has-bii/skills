<!-- frontend-rules: forms v2 -->
# Forms

All forms use TanStack Form through the **form kit**, with the endpoint's schema as the validator and the Feature's mutation hook for submission.

## The form kit: `{{ui}}/components/form/`

The Shared layer has one `createFormHook` setup. Forms import `useAppForm` from it and never call `useForm` or render `form.Field` themselves.

```tsx
// {{ui}}/components/form/form-context.ts
export const { fieldContext, formContext, useFieldContext, useFormContext } =
  createFormHookContexts()

// {{ui}}/components/form/form-hook.tsx
export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, PasswordField, SelectField },
  formComponents: { Form, SubmitButton, AlertForm },
})
```

- Kit components import the contexts from `form-context.ts`, never from `form-hook.tsx`; only `form-hook.tsx` imports the components. This keeps the kit free of import cycles. If the kit predates `form-context.ts` (contexts still exported from `form-hook.tsx`), move them into `form-context.ts` when you next touch the kit.
- Every input goes through a registered field component. If the input type you need is missing, add a field component to the kit and register it. Don't hand-wire a Primitive inside a Feature form.
- The one exception is a read-only display value (for example, an email that can't be changed), which may use the Primitives directly.
- Field components:
  - read the field with `useFieldContext<T>()`
  - show errors only when `isTouched && !isValid`
  - disable themselves while the form is submitting
  - render the label, description and error through the shadcn `Field` Primitives
  - follow the field look in the components-styling Rule doc: optional label and description, the error replaces the description
  - take `showAsterisk?: boolean` (default `false`), which marks a labelled field as required
- Form components:
  - `Form` renders `<form noValidate>` and calls `preventDefault()` + `form.handleSubmit()`
  - `SubmitButton` is disabled when `!canSubmit` and shows loading while `isSubmitting`
  - `AlertForm` shows the form-level server error

## Form files: `<feature>/components/<verb-noun>-form.tsx`

- Each form is its own component file: `create-user-form.tsx`, `update-user-form.tsx`.
- A dialog, sheet or page that hosts a form goes in a separate file and only composes it.
- The form reports success through `onX` props (`onCreated`, `onSaved`), so the host decides whether to close, navigate, or both.

```tsx
const defaultValues: CreateUserInput = { name: '', email: '', role: 'member' }

type CreateUserFormProps = {
  onCreated: () => void
}

export function CreateUserForm({ onCreated }: CreateUserFormProps) {
  const createUser = useCreateUser()

  const form = useAppForm({
    defaultValues,
    validators: {
      onChange: createUserInputSchema,
      onSubmitAsync: async ({ value }) => {
        try {
          await createUser.mutateAsync(value)
        } catch (error: unknown) {
          return toFormError(error)
        }
      },
    },
    onSubmit: () => {
      toast.success('User created')
      form.reset()
      onCreated()
    },
  })

  return (
    <form.AppForm>
      <form.Form>
        <form.AlertForm />
        <form.AppField name="name" children={(field) => <field.TextField label="Name" showAsterisk />} />
        <form.AppField name="email" children={(field) => <field.TextField label="Email" type="email" showAsterisk />} />
        <form.SubmitButton label="Create" />
      </form.Form>
    </form.AppForm>
  )
}
```

## Schema

- Validate with the endpoint's `xInputSchema` from `api/`, using `validators.onChange`.
<!-- if valibotStandardSchema=no -->
- This TanStack Form version needs an adapter for Valibot: pass `validatorAdapter: valibotValidator()` from `@tanstack/valibot-form-adapter` to `useAppForm`. Drop it once Valibot is 1.0+ and TanStack Form is 1.0+.
<!-- end -->
- Write a separate `xFormSchema` only when the form's shape differs from the request (a confirm field, or string inputs that become numbers). Put it in the form file and map the values to `XInput` in `onSubmitAsync`.
- Never write field rules inline. Compose field schemas from `schemas/`.

## Default values

- Create forms use a module-level `const defaultValues: XInput`.
- Edit forms **receive the entity as a prop** and build `defaultValues` from it, typed as `XInput`. Never cast.
- The parent reads the query (`useSuspenseQuery`) and mounts the form with `key={entity.id}`, so a different entity remounts it.
- Form initial values are the only allowed copy of query data (see the state Rule doc). Never sync them with `useEffect` or `form.reset(data)`.

```tsx
function EditUserSection({ userId }: EditUserSectionProps) {
  const { data: user } = useSuspenseQuery(getUserQueryOptions(userId))
  return <UpdateUserForm key={user.id} user={user} onSaved={handleSaved} />
}
```

## Submission

- `validators.onSubmitAsync` awaits the Feature's mutation hook with `mutateAsync`. If it fails, it returns `toFormError(error)`.
- UI effects (toast, `form.reset()`, navigate, calling the `onX` prop) go in the form's `onSubmit`, which only runs after every validator has passed, including the server call.
- When a UI effect needs the mutation's response (navigate to the new id), run it in `onSubmitAsync` right after the `await`.
- Call the mutation hook with no arguments and keep every UI effect in the form. It takes no options (see the api-layer Rule doc).

## Server errors

- `toFormError` (`{{shared}}/lib/api-error`) is the only way an error becomes form errors. It returns `{ form: { title, message }, fields: details }`: field messages go on the matching fields, and the rest goes to the form.
- `<form.AlertForm />` is the only place form-level errors appear. Never toast a failed submit.

## Enforced by lint (Biome)

- `noChildrenProp` is off (project-standards), because TanStack Form uses the `children` prop.
- `noRestrictedImports`: `useForm` from `@tanstack/react-form` outside `{{ui}}/components/form/` → "Use useAppForm from the form kit".

Lint does **not** check these, so follow them yourself: one form per file, inputs only through kit field components, edit forms get the entity as a prop, no sync effects, UI effects in `onSubmit`, server errors only through `toFormError` + `AlertForm`.

## Before you finish

- [ ] The form is its own `<verb-noun>-form.tsx`. The host composes it and reacts to `onX` props.
- [ ] It uses `useAppForm`, `form.Form`, `form.AppField` + kit field components, `form.SubmitButton` and `form.AlertForm`.
- [ ] `validators.onChange` is the endpoint's `xInputSchema`, or an `xFormSchema` only when the shapes differ.
- [ ] `defaultValues` is typed `XInput` with no cast. Edit forms get the entity as a prop and are keyed by its id.
- [ ] The mutation runs in `onSubmitAsync` and returns `toFormError` on failure. UI effects are in `onSubmit`.
- [ ] No `useEffect`/`form.reset(data)` syncing query data. No toast on failure.
- [ ] Any missing input type was added to the kit, not wired by hand.
