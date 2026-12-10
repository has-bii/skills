# Scaffold files

Scaffold files are Shared-layer source files that the Rule docs depend on. Their sources live in `templates/scaffold/` next to SKILL.md. Each one starts with a `// frontend-rules: <file> v<N>` stamp, except the `package.json` files and `turbo.json`, which JSON gives no room for.

## 1. Where each file goes

Each source folder in `templates/scaffold/` maps to a destination. In package mode, `<app>` is each frontend app folder found in step 1 of SKILL.md (such as `apps/web`), and `<name>` is each folder under `packages/features/`; `{{feature}}` renders as that `<name>`:

| Source folder | in-app | package-per-feature |
|---|---|---|
| `core/` | `{{appRoot}}/src/<path>` | `packages/core/src/<path>` |
| `ui/` | `{{appRoot}}/src/<path>` | `packages/ui/src/<path>` |
| `app/` | `{{appRoot}}/src/<path>` | `<app>/src/<path>` |
| `app-root/` | `{{appRoot}}/<path>` | `<app>/<path>` |
| `app-package/` | not written | `<app>/src/<path>` |
| `app-package-root/` | not written | `<app>/<path>` |
| `feature-package/` | not written | `packages/features/<name>/<path>`, once per Feature package |
| `repo-package/` | not written | `<path>` from the repo root |

The files:

- `core/lib/api-error.ts`: `ApiError`, `isApiError`, `toFormError`, `toErrorView`
- `core/lib/api-client.ts`: the axios instance `api` and `onUnauthorized`, plus `api-client.test.ts`, the `onUnauthorized` test
- `ui/lib/toast-error.ts`: `toastError`
- `ui/components/error-alert.tsx`, `page-error.tsx`, `page-not-found.tsx`
- `ui/components/form/`: the Form kit (`form-context.ts`, `form-hook.tsx`, `form.tsx`, `submit-button.tsx`, `alert-form.tsx`, `text-field.tsx`, `password-field.tsx`, `select-field.tsx`, `error-text.tsx`) and `form-kit.test.tsx`, the Form kit tests
- `core/testing/`: `server.ts` (MSW server and the session handler), `setup-tests.ts` (jest-dom, MSW lifecycle, jsdom polyfills)
- `app/setup/auth.ts`: `registerAuthHandlers(queryClient, router)`, which registers `onUnauthorized` to clear the query cache and navigate to `SIGN_IN_PATH` (`/sign-in`), plus `auth.test.ts`. Setup does not edit the entry file
- `app/testing/test-utils.tsx`: `renderRoute`, `renderWithProviders`, `createTestQueryClient`
- `app-package/testing/setup-tests.ts`: package mode only. Runs the core `setup-tests` and adds every Feature package's default handlers before each test
- `repo-package/packages/`: package mode only. `config-typescript/` (`tsconfig.base.json` and its `package.json`), `config-vitest/` (`vitest.shared.ts` and its `package.json`), `tsconfig.json` plus `vitest.config.ts` for `core` and `ui`, and `core`'s `package.json` (named `<scope>/core`, with its `exports` and the scripts from section 6), written only when `packages/core` has none at all
- `repo-package/turbo.json`: package mode only. The `lint`, `typecheck` and `test` tasks, with no `dependsOn`: packages ship source, so no task waits on another package. E2E is not a task
- `app-package-root/`: package mode only. The app's `tsconfig.json` (extends the base and repeats `@/*` and `@/features/*`) and `vitest.config.ts` (merges the app's `vite.config.ts`, `sharedTestConfig` and the app's `setupFiles`). When `vitest.config.ts` is written depends on the app's Vite config (section 5)
- `feature-package/`: package mode only. Each Feature's `tsconfig.json`, `vitest.config.ts` (`setupFiles: ["<scope>/core/testing/setup-tests"]`) and `package.json` (named `<scope>/feature-<name>`, with the scripts from section 6). The `package.json` is written only when the Feature has none at all
- `app-root/`: `playwright.config.ts` and `e2e/auth.setup.ts`

In package mode, each package ships source through subpath `exports`. `.tsx` files live only under `components/`, so these patterns cover every Scaffold file:

| Package | `exports` |
|---|---|
| `core` | `{ "./*": "./src/*.ts" }` |
| `ui` | `{ "./components/*": "./src/components/*.tsx", "./lib/*": "./src/lib/*.ts", "./hooks/*": "./src/hooks/*.ts" }` |

When `packages/ui/package.json` is missing, or either package's `package.json` has no `exports`, list the entry in the summary as a manual edit, and leave every existing `package.json` as it is. The same goes for the workspace globs in the root `package.json`, which must cover `packages/*` and `packages/features/*`. Use a single string target for each export: Vite only tries the first entry of an array.

Features are not imported by package name, so Feature packages need no `exports`. They are reached through the `@/features/*` path alias, which the scaffolded `tsconfig.base.json` maps. Packages that extend it inherit the mapping. TypeScript doesn't merge `paths` from an extended tsconfig, so each `<app>` tsconfig, which sets its own `@/*`, repeats it, relative to the app folder, as `app-package-root/tsconfig.json` shows for an app at `apps/<name>`.

Vite and Vitest resolve it with `resolve: { tsconfigPaths: true }`, which reads each file's own tsconfig. The shared Vitest config sets it; each app's `vite.config.ts` needs it too. When the installed Vite's config schema has no `resolve.tsconfigPaths`, list the `vite-tsconfig-paths` plugin instead. For each existing `tsconfig.base.json`, app tsconfig or Vite config whose mapping is missing (a missing app tsconfig is created from `app-package-root/`; an existing one also gets the template's missing `types` listed), list the entry as a manual edit and leave the file as it is. Never overwrite an existing mapping. An existing `@/features/*` mapping whose target ends in `/src/*` (written by an older Setup) is invalid, since a path target allows only one `*`: list a manual edit changing it to `packages/features/*`, and moving each Feature's `src/` contents to its package root.

## 2. Render

Render each source like a Rule doc, following [placeholders.md](placeholders.md): resolve `<!-- if -->` blocks, then replace `{{shared}}`, `{{ui}}` and the other placeholders. The stamp is already line 1, and there is no template-only text to strip.

- Icons: the sources have blocks for `iconLib=lucide-react` and `iconLib=@tabler/icons-react`. For any other icon library, keep the `lucide-react` block and change that import to the matching icons of the chosen library, keeping the local names (`TriangleAlertIcon` and so on).
- Primitives are imported from `{{primitives}}/<name>`. In package mode that is `<scope>/ui/components/ui`. In-app, set `primitivesPath` in step 1 of SKILL.md:
  1. `components.json` at `appRoot` has `aliases.ui`: use it as is (such as `@/components/ui` or `@/primitives`).
  2. No `components.json`: ask the user for the import path of the Primitives. Offer as the default the folder under the source root that holds `button.tsx` or `input.tsx` (such as `src/primitives/` as `@/primitives`), else `@/components/ui`.

Done when: no rendered file contains `{{`, `<!-- if` or `<!-- end -->`.

## 3. Create only missing files

- A destination that already exists is **skipped**: leave it exactly as it is, even when it has an older stamp. List every skipped path.
- A `.ts` destination counts as existing when the same path with `.tsx` exists, and the other way round (`components/form/error-text.tsx` is skipped next to an existing `error-text.ts`).
- Every other file is **created**.
- In the `.gitignore` next to `playwright.config.ts`, add the line `e2e/.auth/` when it is missing, creating the file if needed. This is the only edit to an existing file.
- On a re-run, the same rules apply: existing Scaffold files are left alone, whatever their stamp.

## 4. Missing dependencies and Primitives

Add these to the missing-dependency list from Preflight when they are not in `package.json` of the app root: `@tanstack/react-form`, `@tanstack/react-router`, `sonner`, `@tanstack/react-query`, `axios`, the `iconLib` package, and `radix-ui` when `polymorphism` is `asChild`. Add the dev dependencies from Preflight plus `@testing-library/dom`, which `@testing-library/react` needs as a peer.

In package mode, check each package's own `package.json`, since a workspace package only sees what it lists (bun and pnpm link per package):

| Package | dependencies | devDependencies |
|---|---|---|
| `core` | `axios` | `vite`, `vitest`, `jsdom`, `msw`, `react`, `react-dom`, `@types/react`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `typescript`, `<scope>/config-vitest`, `<scope>/config-typescript` |
| `ui` | `<scope>/core`, `@tanstack/react-form`, `@tanstack/react-router`, `sonner`, `react`, `react-dom`, the `iconLib` package, `radix-ui` when `asChild` | `vite`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@types/react`, `@types/react-dom`, `typescript`, `<scope>/config-vitest`, `<scope>/config-typescript` |
| each Feature | `<scope>/core`, `<scope>/ui`, `react` | `vite`, `vitest`, `@testing-library/user-event`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@types/react`, `typescript`, `<scope>/config-vitest`, `<scope>/config-typescript` |
| each `<app>` | `<scope>/core`, `<scope>/ui`, its Feature packages, `@tanstack/react-query`, `@tanstack/react-router` | the Preflight dev dependencies, `@testing-library/dom`, `<scope>/config-vitest` |

Use workspace versions for `<scope>/*` packages (`workspace:*` for bun, pnpm and yarn, `*` for npm). List one add command per package, run from that package's folder.

The scaffold uses these shadcn Primitives (in package mode, under `packages/ui`, added from that folder with its own `components.json`): `alert`, `button`, `field`, `input`, `input-group`, `select`, `spinner`, `sonner`. List each one whose file is missing from the folder `{{primitives}}` points to, with one command for the chosen package manager:

| packageManager | command |
|---|---|
| bun | `bunx --bun shadcn@latest add <names>` |
| pnpm | `pnpm dlx shadcn@latest add <names>` |
| npm | `npx shadcn@latest add <names>` |
| yarn | `yarn dlx shadcn@latest add <names>` |

Leave installs and shadcn commands to the user: list them only. The Scaffold files typecheck once the listed installs are done.

## 5. Test config

The tests need the Vitest `test` block from the testing Rule doc in `vite.config.ts` (or `vitest.config.ts`). When it is missing, list it in the summary as a manual edit, with the block to paste, and leave the Vite config as it is.

When a `test` block exists but its `setupFiles` is missing or doesn't include the Scaffold file `setup-tests.ts`, that setup never runs. Leave the config as it is and list a manual edit in the summary that names the existing setup file, with two options:

- Import the Scaffold setup from the existing setup file: add `import "<path>";` at its top, with the path relative to that file (from `src/setupTests.ts`, `./testing/setup-tests`). Recommend this when the existing file also starts an MSW server, so only one server runs.
- Add `./src/testing/setup-tests.ts` to `setupFiles`, relative to the config's root, turning a string into an array.

In package mode, `core`, `ui` and each Feature package get their `vitest.config.ts` and `tsconfig.json` from the scaffold when missing (section 1), merging `sharedTestConfig` from `<scope>/config-vitest/vitest.shared`. An existing Vitest config gets the `setupFiles` check above. Each app gets its `tsconfig.json` when missing. Its Vitest config depends on its Vite config:

- `vite.config.ts` that exports an object, with no `test` block, and no `vitest.config.ts`: write `vitest.config.ts` from `app-package-root/`.
- `vite.config.ts` that exports a function (`defineConfig(({ mode }) => ...)`): write no `vitest.config.ts`, since `mergeConfig` can't merge a function. List the `test` block to add inside it as a manual edit.
- `vite.config.ts` with a `test` block: write no `vitest.config.ts`. Check the block's `setupFiles` for `./src/testing/setup-tests.ts`, the app's own setup from `app-package/`.
- No `vite.config.ts`: write no `vitest.config.ts`. List as a manual edit a `vitest.config.ts` like the `app-package-root/` one, without the `viteConfig` import and its `mergeConfig`.

Each Feature package keeps its default MSW handlers in `testing/handlers.ts` at the package root, imported as `@/features/<name>/testing/handlers`. Each app's `testing/setup-tests.ts` adds them with `server.use(...)`. Setup doesn't write the handlers.

Once the installs and the `test` block are in place, `vitest run` passes on a fresh app (in package mode, from `packages/ui` and `packages/core`): the Form kit tests, the `onUnauthorized` test and the `registerAuthHandlers` test. `renderRoute` needs `src/routeTree.gen.ts`, which the TanStack Router plugin generates once the first route exists. The scaffold's `SESSION_PATH` in `testing/server.ts` and the sign-in steps in `e2e/auth.setup.ts` are defaults for the user to adjust; say so in the summary. So is `SIGN_IN_PATH` (`/sign-in`) in `setup/auth.ts`. The summary also gives the one line to add to the entry file once the router and query client exist: `registerAuthHandlers(queryClient, router)`.

## 6. Package scripts

In package mode, every package (`core`, `ui`, each app, each Feature) needs the `lint`, `test` and `typecheck` scripts from `feature-package/package.json` in its own `package.json`. Turborepo runs them.

Apps also need `"test:e2e": "playwright test"`. Never edit an existing `package.json`: for each one missing a script, list a manual edit naming the file, with the exact `"scripts"` entries to paste (only the missing ones). Only a Feature's and `core`'s `package.json` are ever created (section 1); a missing `package.json` elsewhere is a manual edit too. For an existing `turbo.json` missing any of the `lint`, `typecheck` or `test` tasks, list the missing tasks from `repo-package/turbo.json` as a manual edit and leave the file as it is.

A Feature added after setup gets these files on the next run, under the same create-only-when-missing rule.

