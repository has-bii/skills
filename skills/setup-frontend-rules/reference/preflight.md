# Preflight

Preflight reads installed versions and sets render flags. The flags pick between `<!-- if flag=yes -->` and `<!-- if flag=no -->` blocks in the templates, and `msw` picks between `<!-- if msw=... -->` blocks. Everything here works offline. A docs lookup is optional and never changes a threshold below.

## 1. Read each version

For each package in the table and in the missing-dependency lists, in the app root (the folder with `vite.config.*`):

1. If the package is not in `dependencies` or `devDependencies` of `package.json`, it is **not installed**, even when the lockfile has it as a transitive dependency.
2. Read `version` from `node_modules/<package>/package.json`.
3. If that file is missing, read the entry for the package in the lockfile at the repo root or app root (`bun.lock`, `pnpm-lock.yaml`, `package-lock.json` or `yarn.lock`).
4. If that is missing too, read the range in `package.json` and use its lowest version (`^5.90.0` is `5.90.0`).

## 2. Set the flags

| Flag | `yes` when | Otherwise | Not installed |
|---|---|---|---|
| `queryClientQuery` | `@tanstack/react-query` >= 5.102.0 | `no` (loaders use `ensureQueryData`) | `yes` |
| `react19` | `react` >= 19.0.0 | `no` (context uses `.Provider`) | `yes` |
| `valibotStandardSchema` | `schemaLib` is `zod`, or all of: `valibot` >= 1.0.0, `@tanstack/react-router` >= 1.85.0, `@tanstack/react-form` >= 1.0.0 | `no` (Valibot goes through the TanStack adapters) | `yes` |
| `msw` | `3` when `msw` >= 3.0.0 (`onUnhandledFrame`), `2` when >= 2.0.0 (`http` handlers, `onUnhandledRequest`) | `1` (MSW v1 `rest` handlers) | `3` |
| `vitestProjects` | `vitest` >= 3.2.0 | `no` (`/// <reference types="vitest" />`) | `yes` |

- A package that is not installed counts as `yes` (for `msw`, `3`): the missing-dependency install command gets the current version, which meets every threshold.
- If a version is present but you cannot read it as `major.minor.patch`, use `no` (for `msw`, `1`). That side works on old and new versions alike.
- For `valibotStandardSchema`, a not-installed package among the three counts as meeting its threshold.

## 3. Missing dependencies

Record every package below that is not installed. The summary and the violation report list them with one install command for the chosen package manager (`bun add`, `pnpm add`, `npm install`, `yarn add`; dev ones with `-d`/`-D`).

- Dependencies: `@tanstack/react-router`, `@tanstack/react-query`, `@tanstack/react-form`, `axios`, `zustand`, `sonner`, `class-variance-authority`, `clsx`, `tailwind-merge`, the `schemaLib` package, the `iconLib` package.
- `clsx` and `tailwind-merge` exist to build `cn()`. Skip both when the project already has it another way: the `cn` package is installed (Step 1 rule 1), or a project source file exports a `cn` function (for example `src/lib/utils.ts` or the `ui` package). Record them only when neither is true.
- When `schemaLib` is `valibot` and `valibotStandardSchema` is `no`, also add `@tanstack/valibot-adapter` and `@tanstack/valibot-form-adapter` to dependencies.
- Dev dependencies: `@tanstack/router-plugin`, `babel-plugin-react-compiler`, `@biomejs/biome`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `msw`, `@playwright/test`.
  `@tanstack/router-plugin` is required, not optional: file-based routing is a fixed choice (see `project-structure.md`), and `renderRoute` needs the `routeTree.gen.ts` the plugin generates.

Leave installing to the user: list the commands only.

## 4. Record

Store the flags under `preflight` in `setup.json`, with the keys in [setup-answers.md](setup-answers.md). Run Preflight again on every re-run; versions change.
