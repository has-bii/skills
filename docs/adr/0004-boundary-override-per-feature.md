# One Boundary override per Feature, Features imported as `@/features/<name>`

Biome can't express "a Feature may import itself but no other Feature" in one rule. `noRestrictedImports` only sees the import string, globs have no captures, and override options replace each other instead of merging (see `docs/research/biome-feature-boundary-overrides.md`). So in both Feature placements, every Feature gets its own Boundary override that repeats the full set of bans and allows only its own `@/features/<name>/**`. A Setup re-run lists any Feature without one in the Violation report. We'll revisit this once Biome JS plugins leave Developer Preview, because a plugin can read the importer's path.

In package-per-feature repos, Features are imported as `@/features/<name>/...` everywhere, including in their own files and the App layer, instead of by package name. The shared `tsconfig.base.json` (in `<scope>/config-typescript`) maps `@/features/*` to `packages/features/*`, and every package extends it. Feature packages have no `src/` folder: a TypeScript path target allows only one `*`, so `packages/features/*/src/*` is invalid (TS5062). Apps set `@/*` → `./src/*` for their own code and repeat the `@/features/*` mapping, because TypeScript doesn't merge `paths` across `extends`. Vite and Vitest resolve the alias with `resolve.tsconfigPaths`. Shared packages are still imported by package name. One alias shape for both placements keeps Rule docs and overrides identical.

## Considered options

- **Feature-private `#` subpath imports plus one ban-all override**: one rule and nothing to add per Feature, but it needs a second import convention. We chose one `@/` shape everywhere.
- **Biome JS plugin**: it handles every Feature automatically, but it's a Developer Preview and can break in patch releases.
- **`noPrivateImports`**: its folder-based visibility breaks imports between sibling folders inside a Feature.

## Consequences

- This supersedes ADR 0002's import-path consequences. Imports by package name (`<scope>/feature-*`) are banned everywhere, and the workspace dependency graph no longer enforces boundaries; Boundary overrides do. Apps still list the Feature packages they use as dependencies.
- A `src/features/` folder inside a package-per-feature app is a violation, because the `@/features/*` mapping hides it.
- Setup writes the alias into the base tsconfig it scaffolds. For tsconfig and Vite configs that already exist, it lists the missing alias entries as manual edits and never edits those files. It reports imports by package name instead of rewriting them.
