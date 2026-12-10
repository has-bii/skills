<!-- frontend-rules: error-handling v1 -->
# Error handling

Rules for how errors are represented, caught, shown and logged. These describe how code must look, not how to work.

## `ApiError`: `{{shared}}/lib/api-error.ts`

Every failed request rejects with an `ApiError`. The api-client's error interceptor builds it (see the api-layer Rule doc). This file owns the type and the helpers.

```ts
type ApiErrorFields = {
  status: number
  code: string
  title: string
  message: string
  details?: Record<string, string>
}

export class ApiError extends Error { /* status, code, title, details; message via super */ }

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError
export const toFormError = (error: unknown) => /* { form: { title, message }, fields: details } */
export const toErrorView = (error: unknown) => /* { title, message } with fallbacks */
```

- `status` is `0` when no response arrived (network failure, timeout).
- `details` maps field names to messages, and is only present for validation errors.
- Check errors only with `isApiError(error)`, then branch on `status` or `code`. Never use `instanceof` or read `AxiosError`.
- The fallback text ("Something went wrong" / "Try again in a moment.") is defined once in this file. Never write fallback error text anywhere else.
- Show the server's `title` and `message` as they are. Never rewrite them per screen.

## Route errors

The router sets the defaults once in `app/`:

```ts
export const router = createRouter({
  routeTree,
  defaultErrorComponent: PageError,
  defaultNotFoundComponent: PageNotFound,
})

declare module '@tanstack/react-router' {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation merges only into an interface
  interface Register {
    router: typeof router
  }
}
```

- `PageError` and `PageNotFound` are shared components in `{{ui}}/components/`.
- `PageError` chooses what to show from the error:
  - `status 0`: "Can't reach the server", with Retry
  - `403`: "You don't have access", with no Retry
  - `5xx`: server message, with Retry
  - any other `ApiError`: its `title` and `message`, with no Retry
  - not an `ApiError`: a generic message, with no Retry
- Retry calls `router.invalidate()`. There is always a "Go home" link.
- The error name, message and stack are shown only when `import.meta.env.DEV` is true.
- A route sets its own `errorComponent` only when part of its layout (sidebar, header) must stay visible around the error.

## Query errors

Page data loads in the route loader and is read with `useSuspenseQuery`, so a failed load always reaches the route's error boundary.

<!-- if queryClientQuery=yes -->
```ts
export const Route = createFileRoute('/users/$userId')({
  loader: ({ context: { queryClient }, params }) =>
    queryClient.query(getUserQueryOptions(params.userId)),
})
```

- Use `queryClient.query(...)` in loaders. Never use the deprecated `ensureQueryData`.
<!-- end -->
<!-- if queryClientQuery=no -->
```ts
export const Route = createFileRoute('/users/$userId')({
  loader: ({ context: { queryClient }, params }) =>
    queryClient.ensureQueryData(getUserQueryOptions(params.userId)),
})
```

- Use `queryClient.ensureQueryData(...)` in loaders. Switch to `queryClient.query` when TanStack Query is upgraded to 5.102 or later.
<!-- end -->
- Components never branch on `isError` / `error` for page data.
- A part of the page that the page can work without (a side widget, a stats card) may fail on its own. Wrap it in an error boundary whose fallback renders `<ErrorAlert error={error} />`.

## 404 and 401

- A loader that gets a 404 `ApiError` throws `notFound()`. Every other error passes through untouched.

```ts
loader: async ({ context: { queryClient }, params }) => {
  try {
<!-- if queryClientQuery=yes -->
    return await queryClient.query(getUserQueryOptions(params.userId))
<!-- end -->
<!-- if queryClientQuery=no -->
    return await queryClient.ensureQueryData(getUserQueryOptions(params.userId))
<!-- end -->
  } catch (error: unknown) {
    if (isApiError(error) && error.status === 404) throw notFound()
    throw error
  }
}
```

- 401 is handled only by the `onUnauthorized` handler (see the api-layer Rule doc). Routes and components never check for 401 or redirect to sign-in themselves.

## Mutation errors: show them on the Error surface

Every failed action shows its error in exactly one place, its **Error surface**:

| Where the action runs | Error surface |
|---|---|
| A form | `<form.AlertForm />` + field errors, via `toFormError` (forms Rule doc) |
| An open dialog or sheet with no form (confirm delete) | `<ErrorAlert error={mutation.error} />` inside it |
| Nothing open (row menu item, toggle, inline button) | `toastError(error)` |

```tsx
{deleteUser.error && <ErrorAlert error={deleteUser.error} />}
```

```ts
toggleActive.mutate(input, { onError: toastError })
```

- `ErrorAlert` (`{{ui}}/components/error-alert.tsx`) renders the shadcn destructive `Alert` with `toErrorView(error)`. Never build an error `Alert` by hand.
- Never toast an error when an Error surface exists. Never show the same error both inline and in a toast.
- Clear a dialog's error when it closes (`mutation.reset()`).

## Toasts

- Toasts use sonner through shadcn's `Toaster`, mounted once in `app/`.
- Success toasts are UI effects at the call site (see the api-layer Rule doc). Mutation hooks never toast.
- Error toasts go only through `toastError` (`{{ui}}/lib/toast-error.ts`), which uses `toErrorView`. Never call `toast.error` directly.

## Catching

Catch an error only to turn it into something else: `toFormError`, `notFound()`, or `toastError` / `ErrorAlert` on its Error surface.

- No empty `catch`. No catch-and-log. No catch that swallows the error and returns a default.
- Never catch errors that aren't `ApiError`s just to hide them. Bugs reach the error boundary.
- Rethrow anything you don't handle: `throw error`.
- Type catch variables as `unknown`: `catch (error: unknown)`.

## Logging

- There's no error reporting service in v1.
- No `console.*` in committed code. The only debug output is `PageError`'s dev-only details.

## Enforced by lint (Biome)

- `suspicious/noConsole`: `error`.
- None beyond `noConsole`. `toast.error` vs `toast.success` cannot be told apart by `noRestrictedImports`, so the toast rules are manual.

Lint does **not** check these, so follow them yourself: `isApiError` only, no fallback text outside `api-error.ts`, <!-- if queryClientQuery=yes -->`queryClient.query`<!-- end --><!-- if queryClientQuery=no -->`queryClient.ensureQueryData`<!-- end --> in loaders, no `isError` branches for page data, 404 → `notFound()` in loaders, no 401 handling outside `onUnauthorized`, exactly one Error surface per error, `ErrorAlert`/`toastError` instead of hand-written alerts or `toast.error`, and the catching rules.

## Before you finish

- [ ] Errors are checked with `isApiError` and branched on `status`/`code`. No `AxiosError`, no hand-written fallback text.
- [ ] Page data loads in the loader with <!-- if queryClientQuery=yes -->`queryClient.query`<!-- end --><!-- if queryClientQuery=no -->`queryClient.ensureQueryData`<!-- end --> and is read with `useSuspenseQuery`. No `isError` branches.
- [ ] Optional page parts have their own boundary with `ErrorAlert`.
- [ ] 404s in loaders throw `notFound()`. Nothing besides `onUnauthorized` handles 401.
- [ ] Each failed action shows its error on exactly one Error surface: `AlertForm`, `ErrorAlert`, or `toastError`.
- [ ] No direct `toast.error`. No toast for a failed form submit.
- [ ] Every `catch` transforms or rethrows. No empty catches, no `console.*`.
