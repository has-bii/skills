<!-- frontend-rules: state v1 -->
# State

Pick the first place in this order that fits:

1. **Server data** → TanStack Query (see the api-layer Rule doc)
2. **State a reload or shared link should keep** → route search params
3. **Local to one component** → `useState`
4. **Shared within one subtree, changes rarely** → context
5. **App-wide client state that changes often** → Zustand store

## Server data

- Never copy query data into `useState`, context, or a store. Read it from the query every time.
- Never sync with `useEffect(() => setX(data), [data])`.
- The only exception is a form's initial values.

## Derived state

- Never store a value you can compute from props, state, or query data. Compute it during render.
- Use `useMemo` only when profiling shows it's needed.
- Never use `useEffect` just to copy one piece of state into another.

## Search params

Put filters, sort, pagination, search text, the active tab, and open/closed state for dialogs that can be linked to in the URL. Hover state and unsaved drafts don't go there.

```ts
export const usersSearchSchema = /* {{schemaLib}} object: page (default 1), search (optional), sort (optional) */

export const Route = createFileRoute('/users')({
<!-- if valibotStandardSchema=yes -->
  validateSearch: usersSearchSchema,
<!-- end -->
<!-- if valibotStandardSchema=no -->
  validateSearch: valibotValidator(usersSearchSchema),
<!-- end -->
  loader: /* ... */,
  component: UsersPage,
})
```

```ts
const { page } = Route.useSearch()
const navigate = Route.useNavigate()
navigate({ search: (prev) => ({ ...prev, page: prev.page + 1 }) })
```

- Every route that reads search params declares them with `validateSearch`.
<!-- if valibotStandardSchema=no -->
- Wrap Valibot schemas in `valibotValidator` from `@tanstack/valibot-adapter`. Pass the schema directly once Valibot is 1.0+ and TanStack Router is 1.85+.
<!-- end -->
- Update them with `navigate({ search: (prev) => ... })`. Never build a query string by hand.

## Context

Use context only for values that rarely change: theme, the entity the current subtree is about, or the wiring of a compound component. Never put frequently changing state in context.

```tsx
const UserContext = createContext<User | null>(null)

export function UserProvider({ user, children }: UserProviderProps) {
<!-- if react19=yes -->
  return <UserContext value={user}>{children}</UserContext>
<!-- end -->
<!-- if react19=no -->
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>
<!-- end -->
}

export const useUser = () => {
  const user = useContext(UserContext)
  if (user === null) throw new Error('useUser must be used inside UserProvider')
  return user
}
```

- Each context lives in its own file with its Provider and a `useX` hook that throws outside the provider.
- Export only the Provider and the `useX` hook, never the raw context object.

## Zustand stores

- App-wide stores go in the App layer's `stores/`. A store used by only one Feature goes in that Feature's `stores/`, which should be rare.
- There's one store per file: `stores/<name>-store.ts`. Its only export is `useXStore`.
- Actions live under an `actions` key inside the store. Never call `setState` from outside the store file.

```ts
type UiState = {
  isSidebarOpen: boolean
  actions: {
    toggleSidebar: () => void
    reset: () => void
  }
}

const initialState = { isSidebarOpen: true }

export const useUiStore = create<UiState>()((set) => ({
  ...initialState,
  actions: {
    toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
    reset: () => set(initialState),
  },
}))
```

### Selectors

- Always pass a selector. Never call `useUiStore()` without one.
- Select a single value, or wrap selectors that return objects or arrays in `useShallow`.
- Callers write the selector themselves. Don't export selector hooks.

```ts
const isSidebarOpen = useUiStore((s) => s.isSidebarOpen)
const { toggleSidebar } = useUiStore((s) => s.actions)
```

### Persistence

- `persist` is allowed only for UI preferences (theme, sidebar collapsed).
- Never persist server data, tokens, or anything user-sensitive.

### Sign-out

- Every store that holds user-specific state has a `reset` action.
- Sign-out calls each of those resets plus `queryClient.clear()` at the call site, as a UI effect.

## Enforced by lint (Biome)

No rules specific to this topic. Lint does **not** check these, so follow them yourself: no server data in client state, no derived state, no state-syncing effects, `validateSearch` on routes with search params, context hooks that throw, store calls with selectors, and actions only inside the store.

## Before you finish

- [ ] Each new piece of state lives in the first place in the state order that fits.
- [ ] No query data copied into `useState`, context, or a store. No sync effects.
- [ ] No stored derived values.
- [ ] URL-worthy state is in search params validated by `validateSearch`.
- [ ] Context only holds values that rarely change and has a throwing `useX` hook.
- [ ] Stores: one per file, exported only as `useXStore`, actions under `actions`, `reset` if the state is user-specific.
- [ ] Every store call has a selector. `useShallow` for selectors that return objects or arrays.
- [ ] `persist` only for UI preferences.
