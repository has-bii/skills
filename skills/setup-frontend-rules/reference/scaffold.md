# Scaffold files

Scaffold files are Shared-layer source files that the Rule docs depend on. Their sources live in `templates/scaffold/` next to SKILL.md. Each one starts with a `// frontend-rules: <file> v<N>` stamp.

## 1. Where each file goes

Each source folder in `templates/scaffold/` maps to a destination. In package mode, `<app>` is each frontend app folder found in step 1 (such as `apps/web`):

| Source folder | in-app | package-per-feature |
|---|---|---|
| `core/` | `{{appRoot}}/src/<path>` | `packages/core/src/<path>` |
| `ui/` | `{{appRoot}}/src/<path>` | `packages/ui/src/<path>` |
| `app/` | `{{appRoot}}/src/<path>` | `<app>/src/<path>` |
| `app-root/` | `{{appRoot}}/<path>` | `<app>/<path>` |

The files:

- `core/lib/api-error.ts`: `ApiError`, `isApiError`, `toFormError`, `toErrorView`
- `core/lib/api-client.ts`: the axios instance `api` and `onUnauthorized`, plus `api-client.test.ts`, the `onUnauthorized` test
- `ui/lib/toast-error.ts`: `toastError`
- `ui/components/error-alert.tsx`, `page-error.tsx`, `page-not-found.tsx`
- `ui/components/form/`: the Form kit (`form-hook.tsx`, `form.tsx`, `submit-button.tsx`, `alert-form.tsx`, `text-field.tsx`, `password-field.tsx`, `select-field.tsx`, `error-text.ts`) and `form-kit.test.tsx`, the Form kit tests
- `app/testing/`: `server.ts` (MSW server and the session handler), `setup-tests.ts` (jest-dom, MSW lifecycle, jsdom polyfills), `test-utils.tsx` (`renderRoute`, `renderWithProviders`, `createTestQueryClient`)
- `app-root/`: `playwright.config.ts` and `e2e/auth.setup.ts`

## 2. Render

Render each source like a Rule doc, following [placeholders.md](placeholders.md): resolve `<!-- if -->` blocks, then replace `{{shared}}`, `{{ui}}` and the other placeholders. The stamp is already line 1, and there is no template-only text to strip.

- Icons: the sources have blocks for `iconLib=lucide-react` and `iconLib=@tabler/icons-react`. For any other icon library, keep the `lucide-react` block and change that import to the matching icons of the chosen library, keeping the local names (`TriangleAlertIcon` and so on).
- Primitives are imported from `{{ui}}/components/ui/<name>`. In an in-app project whose `components.json` sets `aliases.ui` to something other than `@/components/ui`, use that alias instead.

Done when: no rendered file contains `{{`, `<!-- if` or `<!-- end -->`.

## 3. Create only missing files

- A destination that already exists is **skipped**: never overwrite, merge or edit it, even when it has an older stamp. List every skipped path.
- Every other file is **created**.
- In the `.gitignore` next to `playwright.config.ts`, add the line `e2e/.auth/` when it is missing, creating the file if needed. This is the only edit to an existing file.
- On a re-run, the same rules apply: existing Scaffold files are left alone, whatever their stamp.

## 4. Missing dependencies and Primitives

Add these to the missing-dependency list from Preflight when they are not in `package.json` (of the app root, or of `packages/ui` in package mode): `@tanstack/react-form`, `@tanstack/react-router`, `sonner`, `@tanstack/react-query`, `axios`, the `iconLib` package, and `radix-ui` when `polymorphism` is `asChild`. Add the dev dependencies from Preflight plus `@testing-library/dom`, which `@testing-library/react` needs as a peer.

The scaffold uses these shadcn Primitives: `alert`, `button`, `field`, `input`, `input-group`, `select`, `spinner`, `sonner`. List each one whose file is missing under the `ui` alias, with one command for the chosen package manager:

| packageManager | command |
|---|---|
| bun | `bunx --bun shadcn@latest add <names>` |
| pnpm | `pnpm dlx shadcn@latest add <names>` |
| npm | `npx shadcn@latest add <names>` |
| yarn | `yarn dlx shadcn@latest add <names>` |

Install nothing and run no shadcn command yourself. The Scaffold files typecheck once the listed installs are done.

## 5. Test config

The tests need the Vitest `test` block from the testing Rule doc in `vite.config.ts` (or `vitest.config.ts`). When it is missing, list it in the summary as a manual edit, with the block to paste. Do not edit the Vite config yourself.

Once the installs and the `test` block are in place, `vitest run` passes on a fresh app: the Form kit tests and the `onUnauthorized` test. `renderRoute` needs `src/routeTree.gen.ts`, which the TanStack Router plugin generates once the first route exists. The scaffold's `SESSION_PATH` in `testing/server.ts` and the sign-in steps in `e2e/auth.setup.ts` are defaults for the user to adjust; say so in the summary.
