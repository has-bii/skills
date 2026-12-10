<!-- frontend-rules: api-layer v1 -->
# API layer

All server communication goes through one axios client, one file per operation, and TanStack Query.

## The client: `lib/api-client.ts` (Shared layer)

- There is exactly one axios instance, `api`. **Import `api` for every request; never import `axios` anywhere else** (lint enforces this).
- It sets `baseURL` from `config/env` and `withCredentials: true`.
- A response interceptor unwraps `response.data`, so requests resolve to the body. Use the resolved value as the body; never read `.data` off a response.
- An error interceptor turns every failure (network failure, timeout, or 4xx/5xx) into an `ApiError`. Code never touches `AxiosError`.

```ts
export const onUnauthorized = (handler: () => void) => { /* stores handler, called on 401 */ }

export type ApiFnReturnType<FnType extends (...args: never[]) => Promise<unknown>> =
  Awaited<ReturnType<FnType>>

declare module '@tanstack/react-query' {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation merges only into an interface
  interface Register {
    defaultError: ApiError
  }
}
```

- `ApiError` (`status`, `code`, `title`, `message`, `details?`) and `isApiError` live in `{{shared}}/lib/api-error.ts`. The error-handling Rule doc owns them.
- The error interceptor parses the backend's error body into `title`, `message` and `details`. With no response it uses `status: 0` and `code: 'network_error'`.
- Check errors with `isApiError(error)` and branch on `status` or `code`.
- On a 401 the client calls the handler registered with `onUnauthorized`. The App layer registers it in `app/`: it clears the query cache and navigates to sign-in. The Shared layer never imports the router.

## Query client: `lib/query-client.ts` (Shared layer)

```ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: false, staleTime: 1000 * 60 },
    mutations: { retry: false },
  },
})
```

`app/` imports it for the provider and the router context. Override a default on a single query only when there's a reason.

## Security

- Auth is an httpOnly session cookie, sent automatically through `withCredentials`.
- Leave tokens to the cookie: never store them in `localStorage`, `sessionStorage`, or JS state, and never set `Authorization` headers by hand.
- Keep secrets on the server: never put them in `VITE_*` env vars. Everything in them ships to the browser.

## Operation files: `<feature>/api/<verb-noun>.ts`

One file per operation, named verb-noun: `get-users.ts`, `get-user.ts`, `create-user.ts`, `sign-in.ts`. Each file contains, in this order:

1. request/response schemas (`xInputSchema`, `xResponseSchema`) and their inferred types
2. the request function, which **always parses the response** with its schema
3. **query:** `xQueryOptions` only, with no `useX` hook. **Mutation:** a `useX` hook.

### Query

```ts
import { queryOptions } from '@tanstack/react-query'
import { api } from '{{shared}}/lib/api-client'
<!-- if placement=in-app -->
import { usersKeys } from '@/features/users/api/query-keys'
<!-- end -->
<!-- if placement=package-per-feature -->
import { usersKeys } from '{{scope}}/feature-users/api/query-keys'
<!-- end -->

export const getUsersResponseSchema = /* array of userSchema */
export type GetUsersResponse = {{schemaLib-infer}}<typeof getUsersResponseSchema>

type GetUsersArgs = {
  page: number
  search?: string
}

export const getUsers = async ({ page, search }: GetUsersArgs) =>
  {{schemaLib-parse getUsersResponseSchema}}(await api.get('/users', { params: { page, search } }))

export const getUsersQueryOptions = (args: GetUsersArgs) =>
  queryOptions({
    queryKey: usersKeys.list(args),
    queryFn: () => getUsers(args),
  })
```

Use it in components and override options by spreading at the call site:

```ts
const { data } = useQuery({ ...getUsersQueryOptions({ page }), enabled: isOpen })
const { data } = useSuspenseQuery(getUsersQueryOptions({ page }))
```

### Route loaders

<!-- if queryClientQuery=yes -->
Loaders call `queryClient.query` with the Feature's options factory, never a request function directly:

```ts
loader: ({ context }) => context.queryClient.query(getUsersQueryOptions({ page: 1 }))
```

The component then reads the same options with `useSuspenseQuery`. Never use `ensureQueryData`, `fetchQuery`, or `prefetchQuery`, which are deprecated.
<!-- end -->
<!-- if queryClientQuery=no -->
Loaders call `queryClient.ensureQueryData` with the Feature's options factory, never a request function directly:

```ts
loader: ({ context }) => context.queryClient.ensureQueryData(getUsersQueryOptions({ page: 1 }))
```

The component then reads the same options with `useSuspenseQuery`. Switch to `queryClient.query` when TanStack Query is upgraded to 5.102 or later.
<!-- end -->

### Mutation

```ts
export const createUserInputSchema = /* object schema */
export type CreateUserInput = {{schemaLib-infer}}<typeof createUserInputSchema>

export const createUser = async (input: CreateUserInput) =>
  {{schemaLib-parse userSchema}}(await api.post('/users', input))

export const useCreateUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKeys.lists() }),
  })
}
```

## Data effects vs UI effects

- **Data effects** (invalidating or updating the cache) live **inside the mutation hook**, so they run wherever the mutation is used.
- **UI effects** (toast, navigate, form reset, closing a dialog) live **at the call site**, through `mutate`'s second argument:

```ts
const createUser = useCreateUser()
createUser.mutate(values, {
  onSuccess: () => {
    toast.success('User created')
    navigate({ to: '/users' })
  },
})
```

- Mutation hooks **take no options parameter**. Callers can't override or skip the data effects.
- A mutation hook never toasts, navigates, or touches form state.

### Optimistic updates

Optimistic updates are opt-in. Use them only when the UI needs instant feedback. When you do, snapshot the cache in `onMutate`, roll back in `onError`, and invalidate in `onSettled`, all inside the hook.

## Query keys: `<feature>/api/query-keys.ts`

Each Feature has one hierarchical key factory. Never write a key array inline.

```ts
export const usersKeys = {
  all: ['users'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
  list: (args: GetUsersArgs) => [...usersKeys.lists(), args] as const,
  details: () => [...usersKeys.all, 'detail'] as const,
  detail: (id: string) => [...usersKeys.details(), id] as const,
}
```

Invalidate at the broadest level that's correct: `usersKeys.lists()` after a create, `usersKeys.detail(id)` plus `usersKeys.lists()` after an update.

## Enforced by lint (Biome)

Merged into the `biome.json` from project-standards:

```jsonc
"style": {
  "noRestrictedImports": {
    "level": "error",
    "options": { "paths": { "axios": "Use the api client from lib/api-client" } }
  }
}
// override: lib/api-client.ts allows axios
```

Lint does **not** check these, so follow them yourself: responses are parsed, there are no query hooks, mutation hooks take no options, UI effects stay out of hooks, and keys come from the factory.

## Before you finish

- [ ] No `axios` import outside `lib/api-client.ts`. No `AxiosError` handling. Errors are checked with `isApiError`.
- [ ] Each new operation is one `verb-noun.ts` file in `api/`: schemas, then the request fn, then `xQueryOptions` or `useX` mutation.
- [ ] The request function parses the response with its schema.
- [ ] Queries are used through `useQuery`/`useSuspenseQuery(xQueryOptions())`. No `useX` query wrappers.
- [ ] Loaders use <!-- if queryClientQuery=yes -->`queryClient.query(xQueryOptions())`<!-- end --><!-- if queryClientQuery=no -->`queryClient.ensureQueryData(xQueryOptions())`<!-- end -->.
- [ ] Mutation hooks own invalidation, take no options, and contain no toast, navigation, or form logic.
- [ ] Query keys come from the Feature's `query-keys.ts`.
- [ ] No tokens in storage, no manual `Authorization` headers, no secrets in `VITE_*`.
