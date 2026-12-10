# Scaffold files

Scaffold files are Shared-layer source files that the Rule docs depend on. Their sources live in `templates/scaffold/` next to SKILL.md. Each one starts with a `// frontend-rules: <file> v<N>` stamp.

## 1. Where each file goes

`templates/scaffold/core/<path>` and `templates/scaffold/ui/<path>` map to these destinations:

| Source folder | in-app | package-per-feature |
|---|---|---|
| `core/` | `{{appRoot}}/src/<path>` | `packages/core/src/<path>` |
| `ui/` | `{{appRoot}}/src/<path>` | `packages/ui/src/<path>` |

The files:

- `core/lib/api-error.ts`: `ApiError`, `isApiError`, `toFormError`, `toErrorView`
- `ui/lib/toast-error.ts`: `toastError`
- `ui/components/error-alert.tsx`, `page-error.tsx`, `page-not-found.tsx`
- `ui/components/form/`: the Form kit (`form-hook.tsx`, `form.tsx`, `submit-button.tsx`, `alert-form.tsx`, `text-field.tsx`, `password-field.tsx`, `select-field.tsx`, `error-text.ts`)

## 2. Render

Render each source like a Rule doc, following [placeholders.md](placeholders.md): resolve `<!-- if -->` blocks, then replace `{{shared}}`, `{{ui}}` and the other placeholders. The stamp is already line 1, and there is no template-only text to strip.

- Icons: the sources have blocks for `iconLib=lucide-react` and `iconLib=@tabler/icons-react`. For any other icon library, keep the `lucide-react` block and change that import to the matching icons of the chosen library, keeping the local names (`TriangleAlertIcon` and so on).
- Primitives are imported from `{{ui}}/components/ui/<name>`. In an in-app project whose `components.json` sets `aliases.ui` to something other than `@/components/ui`, use that alias instead.

Done when: no rendered file contains `{{`, `<!-- if` or `<!-- end -->`.

## 3. Create only missing files

- A destination that already exists is **skipped**: never overwrite, merge or edit it, even when it has an older stamp. List every skipped path.
- Every other file is **created**.

## 4. Missing dependencies and Primitives

Add these to the missing-dependency list from Preflight when they are not in `package.json` (of the app root, or of `packages/ui` in package mode): `@tanstack/react-form`, `@tanstack/react-router`, `sonner`, the `iconLib` package, and `radix-ui` when `polymorphism` is `asChild`.

The scaffold uses these shadcn Primitives: `alert`, `button`, `field`, `input`, `input-group`, `select`, `spinner`, `sonner`. List each one whose file is missing under the `ui` alias, with one command for the chosen package manager:

| packageManager | command |
|---|---|
| bun | `bunx --bun shadcn@latest add <names>` |
| pnpm | `pnpm dlx shadcn@latest add <names>` |
| npm | `npx shadcn@latest add <names>` |
| yarn | `yarn dlx shadcn@latest add <names>` |

Install nothing and run no shadcn command yourself. The Scaffold files typecheck once the listed installs are done.
