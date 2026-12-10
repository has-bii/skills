<!-- frontend-rules: project-structure v2 -->
# Project structure

Rules for where code lives and which code may import which. These describe how code must look, not how to work.

## Layers

There are three layers. Imports only flow downward:

```
App layer      →  Features  →  Shared layer
(app, routes)     (domain)     (domain-free)
```

- **App layer**: one runnable frontend app: app setup, routes, env config, app-wide stores. It is the only layer that combines Features.
- **Feature**: a self-contained unit of domain code. A Feature never imports another Feature.
- **Shared layer**: domain-free code: Primitives, shared components, hooks, helpers, field schemas, types. It never imports a Feature or the App layer.

If two Features need the same code, move it to the Shared layer (when it is domain-free) or combine them in a route. Never import one Feature from another.

<!-- if placement=in-app -->
## Layout

Paths are relative to the app root (`{{appRoot}}`).

```
src/
  app/          # providers, router instance, app shell, global styles      [App layer]
  routes/       # TanStack Router file-based routes                          [App layer]
  config/       # env parsing, constants                                     [App layer]
  stores/       # app-wide Zustand stores                                    [App layer]
  features/     # one folder per Feature                                     [Features]
  components/   # shared components; components/ui/ = shadcn Primitives      [Shared]
  hooks/        # shared hooks                                               [Shared]
  lib/          # configured clients (axios, query client), cn(), helpers    [Shared]
  schemas/      # field schemas used by 2+ Features (email, password)        [Shared]
  types/        # shared types                                               [Shared]
  testing/      # MSW server + handlers, test utils                          [Shared]
  assets/       # images/icons imported in code
public/         # files served as-is (favicon, robots.txt)
e2e/            # Playwright tests
```

There is no `utils/` folder. Helpers go in `lib/`.
<!-- end -->

<!-- if placement=package-per-feature -->
## Layout

```
apps/
  <app>/
    src/
      app/        # providers, router instance, app shell, global styles
      routes/     # TanStack Router file-based routes
      config/     # env parsing, constants
      stores/     # app-wide Zustand stores
      testing/    # setup-tests (adds Feature handlers), test utils
      assets/     # images/icons imported in code
      components/ # app-only shared components (rare)
      hooks/      # app-only shared hooks (rare)
    public/
    e2e/          # Playwright tests for this app
packages/
  features/
    <name>/       # {{scope}}/feature-<name>, code at the package root, no src/   [Features]
  ui/             # {{scope}}/ui: shadcn Primitives, shared components, cn()   [Shared]
  core/           # {{scope}}/core: hooks, lib, schemas/ (field schemas), types, testing/ (MSW server) [Shared]
  config-typescript/  # {{scope}}/config-typescript: shared tsconfig base
  config-vitest/      # {{scope}}/config-vitest: shared Vitest settings
turbo.json
biome.json        # single root config with path overrides
```

- The repo uses {{packageManager}} workspaces + Turborepo.
- Packages ship source and have no build step. Shared packages (`{{scope}}/ui`, `{{scope}}/core`) are imported by package name through subpath `exports`, such as `{ "./*": "./src/*.ts" }` for core; `{{scope}}/ui` maps `./components/*` to `.tsx` and `./lib/*`, `./hooks/*` to `.ts`. Don't use array targets; Vite only tries the first.
- Features are imported through the `@/features/*` path alias, never by package name. The shared `tsconfig.base.json` maps it to `packages/features/*`; an app's tsconfig repeats the mapping next to its own `@/*`, since `paths` don't merge, and Vite and Vitest resolve it with `resolve.tsconfigPaths: true`. A Feature package has no `src/` folder: its code sits next to its `package.json`, because a TypeScript path target allows only one `*`. Each Feature package still has a `package.json` named `{{scope}}/feature-<name>`, and each app lists the Features it uses as dependencies.
- An app's tsconfig also maps `@/*` to its own `src/*`. A package-per-feature app has no `src/features/` folder.
- Dependency direction: `apps → features → ui, core`. A feature package never lists another `feature-*` package as a dependency. `ui` and `core` never depend on features.
- Each package has its own `lint`, `test`, and `typecheck` scripts. Turborepo runs them.
<!-- end -->

## Routes

- Routes are file-based (TanStack Router).
- Route files are thin. They contain loaders, search-param schemas, and the composition of Feature components into a page. No business logic, no data fetching code beyond calling a Feature's query options, no large JSX.
- TanStack Router requires the route export. That is the only place `export const Route` / default-style exports from tooling are allowed.

## Feature anatomy

A Feature has only the subfolders it needs. Don't create empty folders.

```
<feature>/
  api/          # one file per endpoint
  components/
  hooks/
  stores/       # feature-scoped Zustand store (rare)
  schemas/      # field schemas reused within this Feature
  types/
  lib/          # feature helpers
  testing/      # MSW handlers for this Feature's endpoints
```

### `api/`: one file per endpoint

Each endpoint file contains the request/response schemas, the request function, and the query options or mutation hook for that endpoint:

```ts
// <feature>/api/sign-in.ts
export const signInInputSchema = /* object schema using emailSchema, passwordSchema */
export const signIn = (input: SignInInput) => api.post('/auth/sign-in', input)
export const useSignIn = () => useMutation({ mutationFn: signIn })
```

(The api-layer Rule doc defines what goes inside these files.)

### `schemas/`: field schemas only

- Request/response schemas live in the endpoint's `api/` file, not in `schemas/`.
- `schemas/` only holds reusable **field** schemas (`emailSchema`, `passwordSchema`) that endpoint schemas compose.
- A field schema starts in the Feature's `schemas/`. When a second Feature needs it, move it to the Shared layer's `schemas/`.

## Imports

- **No relative imports.** Never use `./` or `../`.
<!-- if placement=in-app -->
- Always import through `@/` (maps to `src/`), including within the same Feature: `@/features/auth/api/sign-in`.
<!-- end -->
<!-- if placement=package-per-feature -->
- Import Features through `@/features/<name>/...` everywhere, including within the same Feature and from apps: `@/features/auth/hooks/use-session`. Never import a Feature by its package name.
- Inside an app, import its own files through `@/` (maps to that app's `src/`).
- Import the Shared layer by package name plus subpath: `{{scope}}/ui/components/ui/button`.
<!-- end -->
- **No barrel files** (`index.ts` that re-exports). Import the file that defines the thing.
- Features never import other Features. The Shared layer never imports Features or the App layer.

## Naming and code style

Naming, exports, TypeScript rules, comments and the full Biome config are in the project-standards Rule doc (`project-standards.md`).

## Components

- `components/ui/` contains only shadcn Primitives. They're generated and rarely edited.
- Other shared components go directly in `components/` or one grouping level deep (`components/layouts/`). They contain no domain code.

## Tests

- Unit and component tests sit next to the code: `sign-in-form.tsx` + `sign-in-form.test.tsx`.
- Playwright tests live in `e2e/`, outside `src/`<!-- if placement=package-per-feature -->, one per app<!-- end -->.
- MSW handlers for a Feature's endpoints live in that Feature's `testing/`. The app's `testing/` sets up the shared server.

## Assets

- Images and icons imported in code go in `src/assets/`.
- Files served by URL as-is go in `public/`.

## Enforced by lint (Biome)

These boundary rules are merged into the `biome.json` defined by project-standards.

- `noRestrictedImports`:
  - everywhere: `./*`, `../*`
<!-- if placement=in-app -->
  - in `src/features/**`: `@/features/*` other than its own Feature, `@/routes/*`, `@/app/*`
  - in shared folders (`src/{components,hooks,lib,schemas,types,testing}/**`): `@/features/*`, `@/routes/*`, `@/app/*`
<!-- end -->
<!-- if placement=package-per-feature -->
  - everywhere: `{{scope}}/feature-*` (use `@/features/<name>`)
  - in `packages/features/**`: `@/features/*` other than its own Feature, `@/routes/*`, `@/app/*`
  - in `packages/{ui,core}/**`: `@/features/*`, `@/routes/*`, `@/app/*`
<!-- end -->

## Before you finish

- [ ] No new relative imports and no new `index.ts` barrels
- [ ] No Feature imports another Feature; Shared code imports no Feature or App code
- [ ] Route files only compose; logic lives in Features
- [ ] New endpoint = one file in `api/` with its schema, request fn, and hook
- [ ] Field schemas used by 2+ Features moved to the Shared layer
- [ ] New files/folders kebab-case, named exports, no empty folders
- [ ] Tests colocated; MSW handlers in the Feature's `testing/`
