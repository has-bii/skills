# Can one glob override replace per-Feature boundary overrides in Biome?

Research for issue #26 (setup-frontend-rules). Checked against Biome 2.6.10 (latest release, 2026-12-10), source at commit [`335213c`](https://github.com/biomejs/biome/tree/335213c817f4c4a28a5a8877757ee52313e28e90).

## Summary

**No, not with `noRestrictedImports` as written today.** No single override can say "a Feature may import itself but not other Features":

1. `noRestrictedImports` matches each `group` glob against the **import source string only**. The importing file's path is not used, and globs can't capture a folder name and use it again (no `$1`, no "current Feature" variable).
2. Override `includes` globs only pick files. They can't pass anything from the file path into a rule's options.
3. When overrides merge, `patterns` (and `paths`) are **replaced as a whole**. So "R + this Feature's negation" has to be written out in full for each Feature.

These ways around it do work. Each has a cost:

- **A (recommended for package mode):** each feature package imports its own files through a subpath-import alias (`#/...`). Then **one** override, `packages/features/**`, can ban every `<scope>/feature-*` import with no exceptions. A Feature never imports itself by package name, so it never needs an exception.
- **B:** a Biome **JavaScript plugin** reads `ctx.filePath` and compares the importer's Feature with the import target's Feature. This is the only option that matches the current alias-based rule for in-app Features, and it does so generically. It is in Developer Preview.
- **C:** keep per-Feature overrides (current approach) and make the gap louder, such as a check that the overrides match the Feature folders.

`noPrivateImports` (the built-in "package visibility" rule) does **not** fit Features. Details below.

## How the skill does it today

From `skills/setup-frontend-rules/reference/biome.md`:

- Rule 1: `S/features/**` bans `@/features/**`, `@/routes/**`, `@/app/**` (package mode: `<scope>/feature-*`, `<scope>/feature-*/**`).
- Rule 2, once per Feature `F`: `S/features/F/**` uses the same group plus `!@/features/F/**` (package mode: `!<scope>/feature-<name>`, `!<scope>/feature-<name>/**`). Every override carries all of `R`, because options replace each other.
- Rule 1 fails closed: a new Feature's imports of its own files fail until its rule 2 override exists.
- `R` also bans every relative import (`./*`, `../*`, `./**`, `../**`), so a Feature has to reach its own files through `@/features/F/...` (in-app) or its package name.

## Evidence

### Rule options replace each other when overrides merge

- `NoRestrictedImportsOptions` implements `Merge` by replacing each whole field: `if let Some(patterns) = other.patterns { self.patterns = Some(patterns); }`, and the same for `paths`. Source: [crates/biome_rule_options/src/no_restricted_imports.rs L37-46 @335213c](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_rule_options/src/no_restricted_imports.rs#L37-L46). So two matching overrides can't add their pattern lists together.
- Config reference: "When multiple overrides configure the same single-value setting, the last matching override takes precedence." [biomejs.dev/reference/configuration/#overrides](https://biomejs.dev/reference/configuration/#overrides) ([source](https://github.com/biomejs/website/blob/main/src/content/docs/en/reference/configuration.mdx)). The "lists combine" rule in that document is about `extends`, not override rule options.

### `group` globs see only the import source

- `Patterns::check_import_restrictions` builds an `ImportSourceCandidate` from `import_source_text` and calls `group.is_match(&candidate)`. The importing file's path is never used. [no_restricted_imports.rs L244-264 @335213c](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_rule_options/src/no_restricted_imports.rs#L244-L264).
- The rule docs describe `patterns`/`group` as "gitignore-style patterns" with `!` negation. The only other knobs are `importNamePattern` and `invertImportNamePattern`, which are regexes on the **imported names**, not on paths. [no_restricted_imports.rs docs](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_js_analyze/src/lint/style/no_restricted_imports.rs), [biomejs.dev/linter/rules/no-restricted-imports](https://biomejs.dev/linter/rules/no-restricted-imports/). The rule exists since 1.6.0 (same file, `version: "1.6.0"`).

### Glob syntax has no captures

- The Glob syntax reference lists only `*`, `**`, `{a,b}`, `\`, `!` and `!!`. It says `?`, character classes and nested alternatives are not supported. No captures or back-references. [biomejs.dev/reference/configuration/#glob-syntax-reference](https://biomejs.dev/reference/configuration/#glob-syntax-reference).
- `overrides.<ITEM>.includes` is "A list of glob patterns selecting the files to which the override applies". It only selects files. (Same page, `#overridesitemincludes`.)

### `noPrivateImports` uses folder visibility that doesn't match Features

- Added in 2.0.0. It reads JSDoc `@public`/`@package`/`@private`, and `defaultVisibility` can be set to `package`. "Package" means "any module that resides in the same folder, or one of its subfolders" **of the exported file's folder**. [no_private_imports.rs docs L21-87 @335213c](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_js_analyze/src/lint/correctness/no_private_imports.rs), [options](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_rule_options/src/no_private_imports.rs).
- `target_path_is_in_same_package_as_self_path` uses the target file's parent folder (or the folder above an `index` file). [L355-380](https://github.com/biomejs/biome/blob/335213c817f4c4a28a5a8877757ee52313e28e90/crates/biome_js_analyze/src/lint/correctness/no_private_imports.rs#L355-L380). So `features/auth/components/x.tsx` **cannot** import a `@package` export from `features/auth/api/sign-in.ts`. `api/` is a sibling folder, not an ancestor. The rule would break normal imports inside a Feature. Making Features work with it would need `@private` exports from a `features/auth/index.ts` barrel, which the skill bans (`noBarrelFile`). It also skips dynamic `import()` and doesn't cover App/Shared layering.

### Plugins

- GritQL plugins "cannot use information such as the semantic model or the path of the file". JavaScript plugins "can use the syntax tree, the semantic model, and the path of the file". [Plugins guide](https://biomejs.dev/guides/plugins/) ([source](https://github.com/biomejs/website/blob/main/src/content/docs/en/guides/plugins.mdx)).
- `ctx.filePath` is "The absolute path of the file being linted". JS plugins are "in the **Developer Preview** stage. Breaking changes can happen in patch releases" ([tracking issue #11420](https://github.com/biomejs/biome/issues/11420)). [JavaScript plugin API](https://biomejs.dev/reference/javascript-plugins/) ([source](https://github.com/biomejs/website/blob/main/src/content/docs/en/reference/javascript-plugins.mdx)). Recent API changes appear in the [CHANGELOG](https://github.com/biomejs/biome/blob/main/packages/%40biomejs/biome/CHANGELOG.md), for example `grit()` queries in JS plugins (#12952) and the removal of `semantic()` (#13066).
- Plugins can be scoped with `{ path, includes }`, and `overrides.<ITEM>.plugins` adds plugins per override. [Configuration reference](https://biomejs.dev/reference/configuration/#overridesitemplugins).

### v1 vs v2

- The skill already requires Biome 2 (`reference/biome.md`). In v2, override file selection uses `includes`; v1 used `include`/`ignore`. Neither version has glob captures, and v1 has no `noPrivateImports` (added in 2.0.0) and no plugins (added in 2.0.0). Nothing in v1 helps.

## Options

### A. Package mode: own-file alias + one ban-all override (pure config)

Each `packages/features/<name>/package.json` declares subpath imports (`"imports": { "#/*": "./src/*" }`, with a matching tsconfig `paths` or `moduleResolution` support), and the package's files import their own code as `#/api/sign-in`. The override list becomes:

- `packages/features/**`: `R + { group: ["<scope>/feature-*", "<scope>/feature-*/**"] }`, and nothing per Feature.

A new Feature works as soon as it follows the template. Importing another Feature's `#/` resolves inside the importer's own package, so it can't cross a boundary. The workspace dependency graph backs this up (ADR 0002).
Costs: a convention for every feature package (template plus tsconfig/bundler resolution of `#` imports). A Feature that imports itself by package name gets flagged, which is arguably correct.

The same trick **doesn't work in-app**. One app-wide alias can't mean "my Feature".

### B. JavaScript plugin that knows the importer's Feature

A plugin queries import declarations and dynamic `import()` calls. It gets the importer's Feature from `ctx.filePath` (`.../features/<F>/...`) and the target's Feature from the source (`@/features/<G>/...` or `<scope>/feature-<G>`), then reports when `F != G`. A `noRestrictedImports` override is still needed for `@/routes/**` and `@/app/**`. Rule 2 goes away in both modes, and new Features need nothing.
Costs: Developer Preview (breaking changes in patch releases), an extra file to ship and keep up to date, the skill must pin or check the Biome version, and it doesn't work before JS plugin support. This conflicts somewhat with the skill's "use Biome built-ins" approach.

### C. Keep per-Feature overrides, make the gap harder to miss

Keep rule 2. Add a cheap check (the skill's Preflight or a script) that compares `S/features/*` or `packages/features/*` with the generated rule 2 `includes` and reports missing ones. Another variant: generate overrides and document a one-line "add a Feature" step.
Costs: the issue stays, just more visible. Config grows with each Feature, and every override repeats all of `R`.

### Rejected

- **One glob override with a negation**: `!@/features/*/**` would allow every Feature, because the glob can't refer to the importer's Feature.
- **Allowing relative imports inside Features**: `../../other-feature/x` would cross boundaries, and a depth-limited ban can't be written, because Feature depth varies.
- **`noPrivateImports` with `defaultVisibility: "package"`**: it uses folder-of-the-target visibility and breaks sibling-folder imports inside a Feature (see above).

## Recommendation

- **Package mode:** adopt **A**. It removes rule 2 with built-in, stable config, and fits ADR 0002 ("Features never import each other" becomes a workspace dependency rule).
- **In-app mode:** keep **C** for now, and make the stale-override case a detected, reported condition instead of a note in the summary. Revisit **B** when Biome JS plugins leave Developer Preview. Track [biomejs/biome#11420](https://github.com/biomejs/biome/issues/11420).
- Either way, keep the "options replace, so every override carries all of R" rule. The source confirms it.
