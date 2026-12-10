---
name: bootstrap-frontend-app
description: Create a TanStack Router + Tailwind + shadcn/ui frontend with the official CLIs in a repo that has no frontend app yet, as a pnpm or bun project or workspace. Run before setup-frontend-rules.
disable-model-invocation: true
---

# Bootstrap frontend app

Create the frontend app that `setup-frontend-rules` writes its Rule docs for. Each tool's own CLI does the part that tool owns: TanStack's CLI creates the app, shadcn's CLI sets up the UI kit. This skill only adds the glue between them, which comes from `templates/` next to this SKILL.md. It never writes Rule docs, lint config or Shared-layer code; those belong to Setup.

Work through the steps in order. Write nothing before the user approves the plan in step 3.

## 1. Check the repo

Search the repo, skipping `node_modules`, for `vite.config.*`. If any exists, stop: tell the user a frontend app is already here and to run `/setup-frontend-rules`.

Record what is already there:
- a root `package.json`
- a workspace: `workspaces` in the root `package.json`, or a `packages` list in `pnpm-workspace.yaml`
- a lockfile: `pnpm-lock.yaml` means `pnpm`, `bun.lock`/`bun.lockb` means `bun`
- saved answers in `docs/agents/frontend/setup.json`
- whether the repo is a git repo

Done when: no `vite.config.*` exists and each item above is recorded.

## 2. Ask

Ask one question at a time and offer the default. Skip any question that `setup.json` already answers.

1. `packageManager`: `pnpm` or `bun`. Default: the lockfile's manager, else `pnpm`.
2. `topology`: `single-frontend` or `several-frontends`.
3. `placement`: `in-app` or `package-per-feature`. Suggest `package-per-feature` for `several-frontends`, else `in-app`.
4. `apps`: the app folder names, only when there will be a workspace (see below). Default: `web`. For `several-frontends`, ask for every name.
5. `uiBase`: `radix` or `base`, the component library under shadcn. Default: `radix`.

**Workspace mode** applies when `topology=several-frontends`, or `placement=package-per-feature`, or the repo already has a workspace. Each app goes in `apps/<name>`. Otherwise use **root mode**: one app at the repo root.

Done when: every question that applies has an answer and the mode is known.

## 3. Show the plan

List every command you will run and every file you will create or edit, in order, for the chosen mode and package manager. In root mode, also list each existing root file that a TanStack app also has (`README.md`, `.gitignore`, `package.json`, `tsconfig.json`, `index.html`, anything under `src/`). Those files are kept, and `.gitignore` gets the app's missing lines.

Done when: the user has approved the plan.

## 4. Create the app

`<name>` is the repo folder name in root mode, else the app name. Write `<pm>` for the chosen package manager and `<dlx>` for its runner (`pnpm dlx` or `bunx --bun`). TanStack's create command for an app at `<dir>`:

```sh
npx -y @tanstack/cli@latest create <name> --router-only --framework React --package-manager <pm> --no-examples --no-git --no-install --target-dir <dir> -y
```

Leave out `--toolchain`. Setup writes the Biome config.

### Root mode

The CLI's `--force` overwrites existing files, so build the app in a new temporary folder first. Run create with `<dir>` set to `<tmp>/app`, then move its output into the repo root:

- `.gitignore`: if the root has one, append each of the app's lines that it lacks. Otherwise copy it.
- `.npmrc`: drop it. It only matters inside a workspace.
- pnpm only, `pnpm-workspace.yaml`: copy only its `allowBuilds` entries into the root file, creating the file if needed. Leave out the `packages` list, because the repo is not a workspace.
- Every other file: copy it only if the root doesn't have it yet.

Then delete the temporary folder.

### Workspace mode

1. If there is no root `package.json`, write `{ "name": "<repo folder name>", "private": true }`. Make sure the root `.gitignore` has `node_modules`, `dist`, `.env` and `*.local`, adding the missing lines or creating the file.
2. Make sure the workspace covers `apps/*`, `packages/*` and `packages/features/*`. Add only the globs that are missing:
   - pnpm: the `packages` list in `pnpm-workspace.yaml`
   - bun: `workspaces` in the root `package.json`
3. For each app, run create with `<dir>` set to `apps/<name>`.
4. pnpm only: move the `allowBuilds` entries from `apps/<name>/pnpm-workspace.yaml` into the root `pnpm-workspace.yaml`. Then delete the app's `pnpm-workspace.yaml` and `.npmrc`. A nested workspace file splits the app off from the workspace.

### Both modes: fix each app's config

The CLI adds two things the other tools trip over:

- **The `#/*` alias.** In the app's `tsconfig.json`, delete the `"#/*"` entry from `paths` and leave `"@/*"`. Also delete the `imports` key from the app's `package.json`. shadcn reads the first path alias; with `#/*` first, `init` can't work out the project and stops at prompts.
- **The `pnpm` key.** bun only: delete the `pnpm` key from the app's `package.json`.
- **Relative imports.** In every file under the app's `src/` except the generated `routeTree.gen.ts`, rewrite each relative import to the `@/` alias (`./router` becomes `@/router`, `../styles.css` becomes `@/styles.css`). Setup's lint rules ban relative imports, so the app starts with no findings.

Done when: every app folder has a `vite.config.ts`, no app tsconfig has a `#/*` path, and no file under an app's `src/` other than `routeTree.gen.ts` has a relative import.

## 5. Set up shadcn/ui

Run `<pm> install` from the repo root first, because shadcn checks for the installed Tailwind. pnpm may print "run pnpm approve": the `allowBuilds` entries from step 4 already cover the packages that need build scripts.

### `placement=in-app`

In each app folder, run:

```sh
<dlx> shadcn@latest init -y -b <uiBase> -p nova --no-monorepo
```

### `placement=package-per-feature`

shadcn's `init` doesn't work in `packages/ui`, because that package has no framework. Its `add` command does, with a hand-written `components.json`:

1. Copy `templates/ui/` to `packages/ui/`, replacing `{{uiBase}}` with the answer. Copy only files that don't exist yet. `packages/ui/tsconfig.json` is temporary: shadcn needs a tsconfig there, and Setup writes the real one later.
2. In each app:
   - Copy `templates/app/components.json` to the app folder, with `{{uiBase}}` replaced.
   - Replace the contents of `src/styles.css` with `templates/app/styles.css`.
   - Add `"@workspace/ui": "workspace:*"` to the app's `package.json` dependencies.
   - Add `"@workspace/ui/*": ["../../packages/ui/src/*"]` and `"@/features/*": ["../../packages/features/*"]` to the app tsconfig's `paths`. Setup reads the second one and leaves the file alone.
3. Run `<pm> install` from the repo root.
4. In `packages/ui`, run `<dlx> shadcn@latest add index utils -y`. This writes the theme into `globals.css`, `src/lib/utils.ts`, and the UI kit's dependencies.
5. Delete `packages/ui/tsconfig.json`.

Done when: every app and `packages/ui` that shadcn ran in has a `components.json`, and `src/lib/utils.ts` exists in each place shadcn ran (`packages/ui` in package mode).

## 6. Prove it builds

From each app folder, run `<pm> run build`.

Done when: every app builds with no errors. If one fails, fix the glue from steps 4 and 5 rather than the CLI output, and build again.

## 7. Save the answers

Write the answers to `docs/agents/frontend/setup.json` under `answers`, using the key names Setup uses:
- `topology`, `placement`, `packageManager`
- `appRoot`, for `in-app` only: `.` in root mode, `apps/<name>` for a single app in workspace mode
- `scope`, for `package-per-feature` only: `@workspace`
- `e2eBaseUrl`: `http://localhost:3000`, the port of the dev script the CLI writes

Keep every key already in the file. `uiBase` and `apps` are not saved, because Setup detects them.

Done when: `setup.json` holds every answer from step 2 that Setup has a key for.

## 8. Commit

In a git repo, run `git status` and check that no `node_modules` or `dist` path shows up; if one does, fix the `.gitignore` from step 4. Then stage the files this run created or changed (including lockfiles), and commit them as `chore: bootstrap frontend app`. Outside git, skip this step.

Done when: the commit exists, or the repo is not a git repo.

## 9. Summary

Post a bullet list:

- the mode, the package manager, and each app folder
- files the CLIs created, and in root mode each existing file kept instead of the CLI's version
- the commit, if any
- next step: run `/setup-frontend-rules`, which picks up these answers

Done when: the summary is posted.
