<!-- frontend-rules: testing v1 -->
# Testing

Rules for what we test, at which level, and how tests must look. These describe how code must look, not how to work.

## Levels

| Level | Tool | Tests |
|---|---|---|
| **Integration** (default) | Vitest + React Testing Library + MSW | A route page or a Feature component, rendered with the real providers. Only the network is faked. |
| **Unit** | Vitest | Pure logic only: `lib/` helpers, schemas, `toFormError` / `toErrorView`, store actions. |
| **E2E** | Playwright | A few critical user journeys (sign-in, the main create/edit/delete flow), against the real backend. |

- Write integration tests by default. Write a unit test only for logic with no UI.
- Don't test hooks on their own with `renderHook`. Test them through the component that uses them, query and mutation hooks included. The only exception is a Shared hook with real logic that no single component fully covers.
- There is no coverage threshold. Every change ships with tests for the behavior it changed.

## Files

- Tests sit next to the code: `sign-in-form.tsx` + `sign-in-form.test.tsx`. No `__tests__/` folders.
- E2E tests live in `e2e/`, outside `src/`, named `<journey>.spec.ts`, one file per journey.
- A Feature's `testing/` folder holds:
  - `handlers.ts`: the default MSW handlers for that Feature's endpoints
  - `builders.ts`: fixture builders for that Feature's response types
<!-- if placement=in-app -->
- The app's `testing/` folder holds `server.ts` (the MSW server, combining every Feature's handlers), `setup-tests.ts` and `test-utils.tsx`.
<!-- end -->
<!-- if placement=package-per-feature -->
- `{{scope}}/core/testing/` holds `server.ts` (the MSW server, with no handlers) and `setup-tests.ts`. Every package's tests run that setup.
- Each Feature package keeps its handlers in `testing/handlers.ts`, imported as `@/features/<name>/testing/handlers`. Each app's `testing/setup-tests.ts` runs the core setup and adds the handlers of every Feature it uses with `server.use(...)` before each test. The app's `testing/` also holds `test-utils.tsx`.
<!-- end -->

## Vitest setup

```ts
// vite.config.ts (or vitest.config.ts)
<!-- if vitestProjects=yes -->
/// <reference types="vitest/config" />
<!-- end -->
<!-- if vitestProjects=no -->
/// <reference types="vitest" />
<!-- end -->
test: {
  environment: 'jsdom',
  globals: false,
  setupFiles: './src/testing/setup-tests.ts',
  exclude: ['**/node_modules/**', '**/e2e/**'],
}
```

```ts
// src/testing/setup-tests.ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from '{{shared}}/testing/server'

<!-- if msw=3 -->
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
<!-- end -->
<!-- if msw=1,2 -->
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
<!-- end -->
afterEach(() => {
  cleanup()
  server.resetHandlers()
  // call reset() on every store that holds user-specific state
})
afterAll(() => server.close())
// polyfills jsdom lacks and Radix needs: ResizeObserver, scrollIntoView, hasPointerCapture
```

- Import `describe`, `it`, `expect`, `vi` from `vitest` in every test file. Globals are off.
- Unhandled requests fail the test. Every request a test makes needs a handler.

## Faking the server: MSW only

- The network is the only thing tests fake, and MSW is how they fake it.
- Never `vi.mock` our own modules: Features, mutation or query hooks, `api-client`, `api-error`, the router or stores.
- `vi.mock` / `vi.stubGlobal` are allowed only for browser APIs jsdom lacks and for third-party modules with side effects.
- Default handlers return the happy path. A test that needs a different response overrides it inline with `server.use(...)`:

<!-- if msw=2,3 -->
```ts
server.use(
  http.post(`${API_URL}/users`, () =>
    HttpResponse.json(
      { code: 'validation', title: 'Invalid user', message: 'Check the fields.', details: { email: 'Email already taken' } },
      { status: 422 },
    ),
  ),
)
```
<!-- end -->
<!-- if msw=1 -->
```ts
server.use(
  rest.post(`${API_URL}/users`, (_req, res, ctx) =>
    res(
      ctx.status(422),
      ctx.json({ code: 'validation', title: 'Invalid user', message: 'Check the fields.', details: { email: 'Email already taken' } }),
    ),
  ),
)
```

- This is MSW v1 (`rest`, `res(ctx...)`). Use the v2 API (`http`, `HttpResponse`) after upgrading to MSW 2.
<!-- end -->

- There is no fake database. For a flow with several steps (create, then the list shows the new item), keep a local array in the test and have the overridden handlers read and write it.
- To check what was sent, capture the request body inside the handler and assert on it. Never spy on the request function.

## Fixtures: builders

```ts
// <feature>/testing/builders.ts
let id = 0
export const buildUser = (overrides: Partial<User> = {}): User => ({
  id: `user-${++id}`,
  name: 'Ada Lovelace',
  email: `ada${id}@example.com`,
  role: 'member',
  ...overrides,
})
```

- Builders return the endpoint's response type, which comes from its schema.
- Values are fixed, not random (no faker/falso). Unique values come from a counter.
- Builders are the only way tests create fixture objects. Don't write object literals for server data inline.

## Rendering: `testing/test-utils.tsx`

- `renderRoute(path, { session? })` mounts the real route tree in a memory-history TanStack Router with the real providers, then waits for the route's loader. Route pages are tested this way, including loaders, `notFound()`, `PageError` and search params.
- `renderWithProviders(ui)` renders a Feature component that needs no route, inside the same providers.
- Both create a fresh `QueryClient` with `createTestQueryClient()` (retries off, `gcTime: Infinity`). Never use the app's `queryClient` singleton in tests.
- Both return `user` from `userEvent.setup()`.
- Both options objects are fully typed.
- Never wait on "loading" text or spinners. Wait for the content you expect with `findBy*`.

## Auth in tests

- Set the session through the session endpoint's MSW handler: `renderRoute('/users', { session: buildUser() })` makes that handler return the user. `session: null` means signed out.
- Never set cookies, tokens or auth stores by hand.
- `onUnauthorized` is tested once, in the App layer: a 401 clears the query cache and lands on sign-in. Feature tests don't test 401.

## Queries and interaction

- Query by what the user perceives, in this order: `getByRole` (with `name`), `getByLabelText`, `getByText`. Use `within(...)` to scope to a dialog, row or form.
- Use `findBy*` for anything that appears after a request. Use `queryBy*` only to assert something is absent.
- Interact with `user` from `userEvent.setup()`. Never use `fireEvent`.
- Never use `data-testid`, `container.querySelector`, or snapshot tests.
- Assert on what the user sees (text, roles, URL) and on requests captured by MSW. Never assert on component state, store internals or how many times a hook was called.

## Forms

A Feature form's test covers, through the UI:

1. A client validation error appears after blur or submit.
2. A valid submit sends the expected body, captured in the MSW handler.
3. A server `ApiError` with `details` shows the field errors, and its `title` / `message` appear in `AlertForm`.
4. The UI effect on success happens (navigation, toast, dialog closes).

- The form kit (`{{ui}}/components/form/`) is tested once, in the Shared layer: disabled while submitting, errors only after touch, `SubmitButton` states.
- Feature form tests never re-test kit behavior.

## Errors

- Every mutation's test covers the failure path. The error must appear on its one Error surface:
  - form: `AlertForm` + field errors
  - open dialog: `ErrorAlert` inside the dialog
  - nothing open: a toast
- In the dialog case, also assert that no toast appeared.
- Route tests cover what the loader does when it fails: a 404 shows `PageNotFound`, and other errors show `PageError` with the right Retry behavior.
- A test that expects an error boundary may silence `console.error` with `vi.spyOn(console, 'error').mockImplementation(() => {})` in that test only, restored afterward.

## Naming

- `describe` names the component or route: `describe('SignInForm')`, `describe('/users/$userId')`.
- Each `it` states the behavior the user sees: `it('shows field errors from the server')`. Never name a test after the implementation (`it('calls setState')`).

## E2E (Playwright)

```ts
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: '{{e2eBaseUrl}}', trace: 'on-first-retry' },
  retries: process.env.CI ? 2 : 0,
  projects: [
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'], storageState: 'e2e/.auth/user.json' }, dependencies: ['setup'] },
  ],
})
```

- E2E runs against the real backend (a seeded test environment), never MSW.
- `e2e/auth.setup.ts` signs in through the UI once and saves `storageState`. `e2e/.auth/` is gitignored.
- Each test creates the data it needs, through the UI or the API, with unique values. It never depends on data from another test or on the order tests run in.
- Use the same query rules: `page.getByRole`, `getByLabel`, `getByText`, and `expect(...).toBeVisible()` / `toHaveURL()`. No CSS or XPath selectors, no `waitForTimeout`.
- Chromium only in v1.

## Scripts

```json
{ "test": "vitest run", "test:watch": "vitest", "test:e2e": "playwright test" }
```

<!-- if placement=package-per-feature -->
- Every package has its own `vitest.config.ts`, which merges `sharedTestConfig` from `{{scope}}/config-vitest/vitest.shared` with its own `setupFiles` (`{{scope}}/core/testing/setup-tests` in `ui` and Feature packages, the app's `./src/testing/setup-tests.ts` in an app), and its own `test` script. Turborepo runs `test`.
- Every package's `tsconfig.json` extends `{{scope}}/config-typescript/tsconfig.base.json`. A package with component tests adds `"@testing-library/jest-dom/vitest"` to `types`.
- E2E stays per app (`apps/<app>/e2e/`) and isn't part of the Turborepo `test` pipeline.
<!-- end -->

## Enforced by lint (Biome)

- None beyond project-standards.

Lint does **not** check these, so follow them yourself:
- no `vi.mock` of our own modules
- no `data-testid`, `fireEvent`, snapshots or `container.querySelector`
- no app `queryClient` singleton in tests
- builders instead of inline fixtures
- explicit `vitest` imports
- a failure-path test for every mutation

## Before you finish

- [ ] The behavior you changed has tests, at integration level unless it is pure logic or a critical journey.
- [ ] Tests sit next to the code. Handlers and builders are in the Feature's `testing/`.
- [ ] Only the network is faked, with MSW. Edge cases use `server.use` overrides.
- [ ] Queries use role/label/text. Interaction uses `userEvent`. No test ids, snapshots or `fireEvent`.
- [ ] Forms: validation, request body, server errors and success effect are covered.
- [ ] Every mutation's failure shows on its one Error surface, and the test asserts it.
- [ ] E2E specs create their own data and don't depend on each other.
