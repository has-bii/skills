---
name: setup-frontend-rules
description: Set up a Vite + React + shadcn project's frontend conventions - writes the Rule docs, the Biome config, the Scaffold files and a Violation report for existing code.
disable-model-invocation: true
---

# Setup frontend rules

Write Rule docs into `docs/agents/frontend/` of the current project, filled in for its choices, and point the agent instructions file at them. Rule docs say how code must look. Each one comes from a file in `templates/rules/` next to this SKILL.md.

Work through the steps in order, one at a time. Steps 1 to 5 only read and draft: write to the project only after the user approves the drafts in step 5. Then write in this order: Rule docs (6), `biome.json` (7), Scaffold files (8), pointer (9), `setup.json` (10), Violation report (11). Write the Scaffold files only once step 7 is done, so the Biome baseline in step 7 is taken without them.

## 1. Explore and detect

First search the repo, skipping `node_modules`, for `vite.config.*`. If none exists, stop: tell the user there is no frontend app yet, and to run `/bootstrap-frontend-app` first and then this skill again.

Read the project and record a detected value for each item below. Leave an item empty when nothing tells you.

| Item | Where to look |
|---|---|
| `topology` | Workspaces in root `package.json` or `pnpm-workspace.yaml`, number of apps with a `vite.config.*`. Values: `single-frontend`, `several-frontends` |
| `packageManager` | Lockfile: `bun.lock`/`bun.lockb` is `bun`, `pnpm-lock.yaml` is `pnpm`, `package-lock.json` is `npm`, `yarn.lock` is `yarn` |
| `schemaLib` | `zod` or `valibot` in `package.json` dependencies |
| `iconLib` | `iconLibrary` in `components.json` mapped to its package (`lucide` is `lucide-react`, `tabler` is `@tabler/icons-react`), else `lucide-react` or `@tabler/icons-react` in dependencies |
| `polymorphism` | shadcn base: `@base-ui/react` in the dependencies of any workspace `package.json` or a `base-*` style in `components.json` is `render`; `@radix-ui/*` or `radix-ui` is `asChild` |
| `appRoot` | Folder holding the frontend's `vite.config.*`, relative to the repo root (`.` for a single app) |
| `apps` | Every folder holding a `vite.config.*` (such as `apps/web`); in package mode each one is an `<app>` in [reference/scaffold.md](reference/scaffold.md) |
| `scope` | The npm scope shared by the workspace package names (`@acme` from `@acme/ui`) |
| `primitivesPath` | In-app only: `aliases.ui` in `components.json` at `appRoot`. With no `components.json`, the folder holding the shadcn Primitives, as in [reference/scaffold.md](reference/scaffold.md) |

If `docs/agents/frontend/setup.json` exists, load its answers and ask only the questions it has no answer for. It is a re-run only when that file has a `templates` key; `bootstrap-frontend-app` writes the file with `answers` alone before the first run. Also record the version in the stamp line of each Rule doc already in `docs/agents/frontend/`.

Done when: every item has a detected value or is marked empty.

## 2. Ask

Ask one question at a time, in this order. Offer the detected value as the default so the user can accept it in one word.

When an answer contradicts a detected value (such as `pnpm` with a `bun.lock`, or a several-frontends topology when only one app was found), say so once, naming the evidence, and ask the user to confirm. Take the confirmed answer without asking again.

1. `topology`: `single-frontend` or `several-frontends`.
2. `placement`: `in-app` or `package-per-feature`. Suggest `package-per-feature` when the repo already has `packages/features/*` or the topology has several frontends, else `in-app`. The user may override it.
3. `schemaLib`: `zod` or `valibot`.
4. `packageManager`: `bun`, `pnpm`, `npm` or `yarn`.
5. `iconLib`: `lucide-react`, `@tabler/icons-react` or another package name.
6. `responsive`: `mobile-first` or `desktop-only`.
7. `reducedMotion`: `yes` or `no`.
8. `appRoot` when `placement=in-app`, or `scope` (npm scope such as `@acme`) when `placement=package-per-feature`.
9. `e2eBaseUrl`: the URL of the seeded e2e test environment, such as `http://localhost:5173`.
10. `primitivesPath`, only in-app when there is no `components.json`: the import path of the shadcn Primitives, with the detected folder as the default (see [reference/scaffold.md](reference/scaffold.md)).
11. `pointerFile`, only when the repo root has neither `CLAUDE.md` nor `AGENTS.md`: which of the two to create. Otherwise take `CLAUDE.md` if it exists, else `AGENTS.md`, without asking.

Take `polymorphism` from detection without asking. If it was not detected, use `asChild`.

Locked Concerns get no question: TanStack Router, TanStack Query, axios, TanStack Form, Tailwind with `cn()` and CVA, shadcn/ui, Zustand, React Compiler, Vitest, React Testing Library, MSW, Playwright and Biome.

Done when: every question has an answer, every contradiction with a detected value is confirmed, and `polymorphism`, `pointerFile` and (in-app) `primitivesPath` are set.

## 3. Preflight

Run Preflight as described in [reference/preflight.md](reference/preflight.md). It sets the render flags `queryClientQuery`, `react19`, `valibotStandardSchema` and `vitestProjects`, and lists missing dependencies.

Done when: every Preflight flag has a value from [reference/setup-answers.md](reference/setup-answers.md) and every missing dependency is listed.

## 4. Render

Render each of the eight templates in `templates/rules/` with the answers and Preflight flags, following [reference/placeholders.md](reference/placeholders.md). The output file name is the template file name, placed in `docs/agents/frontend/` at the repo root.

On a re-run, sort each rendered doc by comparing the stamp version of the existing doc with the template's stamp version:

- **New**: no doc on disk. Treat it as on a first run.
- **Out of date**: the existing stamp is below the template's. Build the unified diff from the current file to the new render.
- **Up to date**: the existing stamp is equal or higher. Leave the doc alone and show nothing for it, even if it has local edits.

Done when: every rendered doc starts with its `<!-- frontend-rules: <topic> v<N> -->` stamp and contains no `{{`, no `<!-- if` and no `<!-- end -->`, and on a re-run every doc is sorted as new, out of date or up to date.

## 5. Show drafts and confirm

Build `biome.json` as in [reference/biome.md](reference/biome.md) without writing it yet.

Render the Scaffold files as in [reference/scaffold.md](reference/scaffold.md) without writing them yet. Sort them into created (not on disk) and skipped (already on disk, whatever their stamp, on a first run or a re-run).

List every file you will write or edit:

- each Rule doc, with its full render
- `setup.json`
- `violations.md`, for an existing project
- `biome.json` with its path: the full file if new, else the diff and every Config conflict
- each Scaffold file to create, and each skipped Scaffold file
- the `.gitignore` line for `e2e/.auth/`
- `pointerFile`, with the pointer section from step 9

On a re-run, the Rule doc entries cover only new and out-of-date docs; every other entry stays. Show each out-of-date doc as its diff and ask for approval one doc at a time, since approving overwrites the user's local edits in it.

Let the user edit or drop items, then apply their changes.

Done when: the user has approved the list.

## 6. Write Rule docs

Write each approved Rule doc to `docs/agents/frontend/` at the repo root. On a re-run, write only approved new and out-of-date docs; keep every other doc byte for byte.

Done when: each approved doc exists on disk and a search of the folder for `{{` and `<!-- if` finds nothing.

## 7. Write and prove biome.json

Write or merge the approved `biome.json`, then prove its rules work, both as in [reference/biome.md](reference/biome.md).

Write no Scaffold file before this step is done.

Done when: Biome fails on the planted cross-Feature and `axios` imports, the probe files are gone, and Biome reports only the baseline diagnostics.

## 8. Write Scaffold files

Start only after step 7 is done. Write each approved Scaffold file that does not exist yet and add the `.gitignore` line, as in [reference/scaffold.md](reference/scaffold.md). Leave every existing file exactly as it is, on a first run or a re-run.

Done when: each approved Scaffold file exists, and every file that existed before is unchanged.

## 9. Write the pointer

In `pointerFile`, write this section. If a `## Frontend rules` section already exists, replace it in place, from its heading up to the next `## ` heading or the end of the file. Otherwise append it.

```markdown
## Frontend rules

Before writing frontend code, read the relevant Rule doc in `docs/agents/frontend/`:

- `docs/agents/frontend/project-structure.md`: before adding files or folders, or adding imports between them.
- `docs/agents/frontend/project-standards.md`: before writing any code (naming, types, exports, comments, stack).
- `docs/agents/frontend/api-layer.md`: before adding or changing a request, query, mutation, loader or query key.
- `docs/agents/frontend/state.md`: before adding state, context, search params or a Zustand store.
- `docs/agents/frontend/forms.md`: before building or changing a form or a form kit component.
- `docs/agents/frontend/components-styling.md`: before building a component, styling, or adding icons.
- `docs/agents/frontend/error-handling.md`: before handling, showing or catching an error.
- `docs/agents/frontend/testing.md`: before writing or changing tests.
```

Keep one line per Rule doc in `docs/agents/frontend/` (on a re-run this includes docs left alone) and drop lines for docs the user dropped. Use the path relative to the pointer file.

Done when: `pointerFile` has exactly one `## Frontend rules` section listing every written doc.

## 10. Write the Setup answers

Write `docs/agents/frontend/setup.json` next to the Rule docs, with the keys and shape in [reference/setup-answers.md](reference/setup-answers.md). On a re-run, keep the existing answers, add the new ones, and keep the old version for each doc left alone or declined.

Done when: `setup.json` holds every answer, every Preflight flag and one version per written doc.

## 11. Violation report

When the project already has source files (anything under the source root besides what shadcn, Vite and the TanStack CLI create (`main.tsx`, `router.tsx`, `routeTree.gen.ts`, and routes left as generated), and besides files stamped `frontend-rules:` by an earlier run), build the Violation report as in [reference/violations.md](reference/violations.md). It writes only `docs/agents/frontend/violations.md`, replacing any old one, and changes no code.

Done when: `violations.md` lists every Biome finding and grep match grouped by Rule doc, plus Features without a Boundary override, Config conflicts, skipped Scaffold files and missing dependencies, and the source checksums match apart from Scaffold files written this run.

## 12. Summary

Post the summary as a bullet list, one bullet per item that applies:

- Files written or edited, and items the user dropped.
- Every Config conflict, and the baseline count by rule.
- Scaffold files created and skipped.
- Missing dependencies, with their install command (in package mode, one per package). Quote each `workspace:*` spec (`'@scope/ui@workspace:*'`) so zsh doesn't expand it. In package mode, also tell the user to run the package manager's install from the root: the scaffolded config packages aren't linked until then, and the build fails without them.
- Missing Primitives, with their `shadcn add` command.
- Manual edits: each one [reference/scaffold.md](reference/scaffold.md) lists, named by file with the text to paste.
- Re-run setup after adding a Feature, so it gets its Boundary override and its config files.
- The entry-file line and the scaffold defaults to adjust, as [reference/scaffold.md](reference/scaffold.md) lists them.
- The Violation report path and its finding count per Rule doc, if one was written.

Done when: the summary is posted.
