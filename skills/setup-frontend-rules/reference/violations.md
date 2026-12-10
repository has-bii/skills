# Violation report

How to list every place an existing project breaks its Rule docs. This step only reads: run Biome as `biome lint` without `--write` or `--fix` (not `check`), and leave every source file unedited and unformatted.

`S` is the source root: `src` when `appRoot` is `.`, else `<appRoot>/src`. In package mode, check `apps/*/src` and `packages/*/src` (and `packages/features/*/src`) instead. Paths in the report are relative to the repo root.

Scaffold files from an earlier run are not the user's code. On a re-run, leave out every file whose line 1 holds a `frontend-rules:` stamp from the Biome findings and the grep checks; Scaffold files written this run are still checked.

Generated files (the shadcn Primitives and the `cn` helper file) are exempt from style rules through the overrides in [biome.md](biome.md), so Biome leaves those findings out. The grep checks still run on them.

## 1. Biome findings

Run `biome lint --reporter=json` from the config folder `C` (see [biome.md](biome.md)) on each source root, after the probe folders are gone. Keep every diagnostic: file, line, category. A file-level diagnostic with no line (such as `useFilenamingConvention`) gets line 1. Map the category to a Rule doc:

| Category | Rule doc |
|---|---|
| `lint/style/noRestrictedImports` with a Feature, Shared layer, relative path or "not the package name" message | project-structure |
| `lint/style/noRestrictedImports` with the `axios` message | api-layer |
| `lint/style/noRestrictedImports` with the `useForm` message | forms |
| `lint/style/noRestrictedImports` with the `forwardRef` or icon message | components-styling |
| `lint/suspicious/noConsole` | error-handling |
| `lint/nursery/useTailwindSortedClasses`, `lint/nursery/useSortedClasses` | components-styling |
| anything else | project-standards |

The finding is the diagnostic's message, cut to one line.

## 2. Grep checks

Biome can't see these. Search every `.ts` and `.tsx` file under the source roots (skip `node_modules`, `dist` and generated files such as `routeTree.gen.ts`). Report each matching line once per check. A line that matches a Biome finding with the same meaning is reported once, under Biome.

| Rule doc | Pattern (regex) | Skip files | Finding |
|---|---|---|---|
| error-handling | `toast\.error\(` | `lib/toast-error.ts` | direct `toast.error`, use `toastError` |
| error-handling | `instanceof\s+(ApiError\|AxiosError)` | `lib/api-error.ts` | `instanceof` error check, use `isApiError` |
| error-handling | `AxiosError` | `lib/api-client.ts`, `lib/api-error.ts` | reads `AxiosError` |
| error-handling | `catch\s*(\([^)]*\))?\s*\{\s*\}` | | empty catch |
| error-handling | `console\.` | | `console.*` call |
| forms | `\buseForm\s*\(` | `components/form/` | raw `useForm`, use `useAppForm` |
| forms | `form\.reset\(` | | `form.reset` syncs query data |
| api-layer | `\.(ensureQueryData\|fetchQuery\|prefetchQuery)\(` only when `queryClientQuery=yes`; `\.(fetchQuery\|prefetchQuery)\(` when `no` | | deprecated loader call |
| api-layer | `queryKey:\s*\[` | `queries/`, `query-keys` files | inline query key array |
| api-layer | `(localStorage\|sessionStorage)\.` | | storage access in app code |
| api-layer | `Authorization` | | hand-set `Authorization` header |
| components-styling | `\bforwardRef\b` | | `forwardRef` |
| components-styling | `\b(dark):` inside a `className` or `cn(` string | | `dark:` utility |
| components-styling | `\b(bg\|text\|border\|ring\|fill\|stroke\|from\|to\|via\|outline\|divide\|placeholder\|shadow\|accent\|caret\|decoration)-(slate\|gray\|zinc\|neutral\|stone\|red\|orange\|amber\|yellow\|lime\|green\|emerald\|teal\|cyan\|sky\|blue\|indigo\|violet\|purple\|fuchsia\|pink\|rose)-\d{2,3}\b` | | Tailwind palette colour |
| components-styling | `#[0-9a-fA-F]{3,8}\b\|rgba?\(` in `.tsx` | | raw colour value |
| components-styling | `style=\{` | | inline `style` |
| components-styling | `\.module\.css` | | CSS module |
| components-styling | `\b(useMemo\|useCallback)\(\|\bmemo\(` with no comment on the line above | | manual memoisation |
| components-styling | files named `*-styles.ts` | | class-string constants file |
| project-standards | `^\s*(export\s+)?interface\s` | | `interface`, use `type` |
| project-standards | `^\s*(export\s+)?(const\s+)?enum\s` | | `enum` |
| project-standards | `React\.FC\b\|:\s*FC<` | | `React.FC` |
| project-standards | `:\s*any\b\|<any>\|as any\b` | | `any` |
| project-standards | `\bas\s+(?!const\b)[A-Za-z]` with no comment on the line above, outside the braces of an `import { }` or `export { }` list (`a as b` there is a rename) | | `as` cast |
| project-standards | `[\w\)\]]!\.\|[\w\)\]]!\)\|[\w\)\]]!;` | | non-null assertion |
| project-standards | `export\s+\*\s+from` | | `export *` |
| project-standards | `\b(TODO\|FIXME)\b` | | `TODO` comment |
| project-structure | folders named `utils/` or `__tests__/` | | wrong folder |
| project-structure | package mode: a `src/features/` folder inside an app | | `src/features/` in a package-per-feature app, hidden by the `@/features/*` alias |
| state | `useEffect\(\s*\(\)\s*=>\s*\{?\s*set[A-Z]\w*\(` | | `useEffect` copying state |
| state | `\.setState\(` | store files | `setState` outside the store |
| testing | `data-testid\|getByTestId\|queryByTestId\|findByTestId` | | `data-testid` |
| testing | `\bfireEvent\b` | | `fireEvent`, use `userEvent` |
| testing | `toMatchSnapshot\|toMatchInlineSnapshot` | | snapshot test |
| testing | `container\.querySelector` | | `container.querySelector` |
| testing | `vi\.mock\(\s*["'](@/\|\.\|<scope>/)` | | `vi.mock` of our own module |
| testing | `renderHook\(` | `S/hooks/` | `renderHook` on a non-Shared hook |
| testing | `waitForTimeout\(` | | `waitForTimeout` in e2e |

Before reporting a grep match, read the line. Report it unless it is plainly not code (inside a string or comment that isn't a `TODO`, or a word match in a name). When in doubt, report it.

## 3. Write violations.md

Write `docs/agents/frontend/violations.md`, replacing any old copy. Use this shape:

```markdown
# Violation report

Generated by setup-frontend-rules. Overwritten on each run. No code was changed.

## project-structure

- frontend/src/features/billing/invoice.tsx:7 - noRestrictedImports - A Feature imports only itself and the Shared layer

## error-handling

- frontend/src/features/billing/invoice.tsx:25 - toast.error - direct `toast.error`, use `toastError`

## Features without a Boundary override

- frontend/src/features/billing: added this run

## Config conflicts

- linter.rules.suspicious.noConsole: "off" -> "error"

## Skipped Scaffold files

- frontend/src/lib/api-error.ts: already exists

## Missing dependencies

- @biomejs/biome: bun add -d @biomejs/biome
```

- One section per Rule doc, in the pointer's order, holding Biome and grep findings sorted by path and line. Leave out Rule docs with no findings.
- One line per finding: `path:line - rule - finding`. The rule is the Biome rule name or the grep check's short name.
- Then `Config conflicts`, `Features without a Boundary override` (every Feature folder the existing config had no Boundary override for, noted in [biome.md](biome.md) before merging; setup adds it this run), `Skipped Scaffold files` and `Missing dependencies` from the earlier steps. Write `- none` under a section that is empty.
- Biome diagnostics in files the Setup skill wrote this run (Scaffold files) are still listed.

## 4. Prove nothing changed

Before step 1, record a checksum of every file under the source roots (for example `find <root> -type f -not -path '*/node_modules/*' | sort | xargs shasum`). After step 3, compare again. The only allowed differences are Scaffold files written this run. If anything else changed, restore it and tell the user.
