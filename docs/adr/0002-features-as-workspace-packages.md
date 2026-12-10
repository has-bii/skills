# Features as workspace packages in multi-app repos

When a repo has several frontend apps, each Feature becomes its own workspace package (`packages/features/<name>`, named `@<scope>/feature-<name>`), next to `packages/ui` and `packages/core`. Single-app repos, and repos with a backend and one frontend, keep Features in the app (`src/features/`). The Setup skill asks for the Repo topology and suggests the placement, and the user can override it.

We didn't choose a single `packages/features` package, because it pays the monorepo cost without the boundary. With one package per feature, "Features never import each other" becomes a dependency rule the workspace checks, and each app installs only the Features it uses.

## Consequences

> The import-path consequences below (`@/` only inside apps, imports by package name, the workspace as the boundary check) are superseded by ADR 0004.

- The project-structure Rule template has two variants. The other Rule docs talk about Feature, Shared layer, and App layer, never paths.
- `@/` only works inside apps. Packages import by package name through subpath `exports`, and are source-only (no build step) under Turborepo.
- bun hoists dependencies, so Biome also bans `@<scope>/feature-*` inside feature packages.
