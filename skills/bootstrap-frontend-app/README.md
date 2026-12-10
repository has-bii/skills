# bootstrap-frontend-app

Creates a **TanStack Router + Tailwind + shadcn/ui** frontend in a repo that has no frontend app yet, using each tool's official CLI. Run [setup-frontend-rules](../setup-frontend-rules/README.md) afterwards to add the conventions.

You run it by hand. It refuses to run if the repo already has a `vite.config.*`, so it never touches an existing app. A repo that already has other code, like a backend, is fine.

## Install

```sh
npx skills@latest add has-bii/skills --skill=bootstrap-frontend-app
```

## Usage

```
/bootstrap-frontend-app
```

The skill:

1. **Checks** that there's no frontend app yet.
2. **Asks** for the package manager (pnpm or bun), the Repo topology, the Feature placement, the app names and the shadcn base (Radix or Base UI).
3. **Shows the plan** (every command and file) and waits for your approval.
4. **Creates** the app with `@tanstack/cli create --router-only` and sets up shadcn/ui with its CLI.
5. **Builds** each app to prove it works.
6. **Saves** your answers to `docs/agents/frontend/setup.json` so `setup-frontend-rules` doesn't ask them again, commits, and tells you to run `/setup-frontend-rules`.

## Layouts

| Your answers | Result |
|---|---|
| One frontend, Features in the app | One app at the repo root, with shadcn in the app |
| Several frontends, or Features as packages, or the repo is already a workspace | A workspace with `apps/<name>` |
| Features as packages | Also creates `packages/ui` (`@workspace/ui`), which holds the shadcn Primitives and theme for every app |
