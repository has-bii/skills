# Biome config

How to build, merge and prove the project's `biome.json`. The base is [templates/config/biome.json](../templates/config/biome.json).

## Where it lives

Pick the config folder `C`:

1. An existing `biome.json` or `biome.jsonc` at `appRoot` (in-app) wins, such as `frontend/biome.json` holding `"root": true`.
2. Else an existing one at the repo root.
3. Else write a new `biome.json` at `appRoot` in-app, or at the repo root in package mode.

Edit the existing file in its own format (`biome.jsonc` stays `.jsonc`). Biome resolves `includes` globs relative to `C`, so write every path below relative to `C`, and run every Biome command from `C`.

## Check the installed Biome

Read the version from `node_modules/@biomejs/biome/package.json`. If Biome is not installed, use the latest 2.x through the package manager's runner (`bunx`, `pnpm dlx`, `npx`, `yarn dlx`) and report the missing dev dependency with its add command. Take the version from `biome --version`, and read the schema at `https://biomejs.dev/schemas/<version>/schema.json` in place of the local `configuration_schema.json` below.

- Biome 1.x: stop this step. Report that Biome 2 is required and that `biome migrate` upgrades the config. Write nothing.
- Look up rule names in `node_modules/@biomejs/biome/configuration_schema.json`. If it has no `useTailwindSortedClasses`, replace that nursery entry with `"useSortedClasses": { "level": "error", "options": { "functions": ["cn", "cva"] } }`. If it has no `tailwindDirectives`, drop the `css` block.
- Add `"$schema": "https://biomejs.dev/schemas/<version>/schema.json"` with the version in use.

Build-time notes (checked on Biome 2.6):

- `useNamingConvention` stays bare `"error"`. Its defaults already accept CONSTANT_CASE and PascalCase module constants, PascalCase components, `xSchema`, `useX` and `Route`, so it needs no `conventions`.
- `nursery/useTailwindSortedClasses` replaced `style/useSortedClasses` and reads its class functions from the top-level `tailwind` config, whose defaults include `cn` and `cva`. Only the `useSortedClasses` fallback above needs `options.functions`.

## Restricted imports

Build one options object, `R`, and put it where the base has `"{{restrictedImports}}"`. Overrides in Biome replace a rule's options instead of adding to them, so every override below sets `"noRestrictedImports": { "level": "error", "options": ... }` with all of `R` plus its own patterns.

`R.paths`:

| Import | Entry |
|---|---|
| `axios` | `"Use the api client from lib/api-client"` |
| `react` | `{ "importNames": ["forwardRef"], "message": "Pass ref as a prop" }` |
| `@tanstack/react-form` | `{ "importNames": ["useForm"], "message": "Use useAppForm from the form kit" }` |
| each icon package in `lucide-react`, `@tabler/icons-react`, `react-icons` other than `iconLib` | `"Use <iconLib>"` |

`R.patterns`:

- `{ "group": ["./*", "../*", "./**", "../**"], "message": "Import through the alias, not a relative path" }`
- `{ "group": ["react-icons/**"], "message": "Use <iconLib>" }` unless `iconLib` is `react-icons`
- Package mode only: `{ "group": ["<scope>/feature-*", "<scope>/feature-*/**"], "message": "Import Features through @/features/<name>, not the package name" }`

Then add the user's own entries (see Merge) after ours.

Globs need `**` to match more than one path segment: `@/features/*` does not match `@/features/auth/api/sign-in`.

## Overrides

Append these after the base override, in this order. A later override wins over an earlier one for the same file. `S` is the source root relative to `C`: `src` when `C` is `appRoot`, else `<appRoot>/src`. Each `+ x` means `R` with pattern `x` added.

In-app (`placement=in-app`):

1. `S/features/**`: `R + { "group": ["@/features/**", "@/routes/**", "@/app/**"], "message": "A Feature imports only itself and the Shared layer" }`.
2. For each folder `F` in `S/features/`: `S/features/F/**`: `R + { "group": ["@/features/**", "!@/features/F/**", "@/routes/**", "@/app/**"], "message": "A Feature imports only itself and the Shared layer" }`.
3. `S/{components,hooks,lib,schemas,types,testing}/**`: `R + { "group": ["@/features/**", "@/routes/**", "@/app/**"], "message": "Shared code never imports Features or the App layer" }`.
4. `S/lib/api-client.ts`: rule 3's options without the `axios` path.
5. `S/components/form/**`: rule 3's options without the `@tanstack/react-form` path.

Package mode (`placement=package-per-feature`, `scope` such as `@acme`). Features are imported as `@/features/<name>/...` everywhere, and `R` already bans their package names:

1. `packages/features/**`: `R + { "group": ["@/features/**", "@/routes/**", "@/app/**"], "message": "A Feature imports only itself and the Shared layer" }`.
2. For each package folder `F` in `packages/features/`: `packages/features/F/**`: `R + { "group": ["@/features/**", "!@/features/F/**", "@/routes/**", "@/app/**"], "message": "A Feature imports only itself and the Shared layer" }`.
3. `packages/{ui,core}/**`: `R + { "group": ["@/features/**", "@/routes/**", "@/app/**"], "message": "ui and core never import Features or the App layer" }`.
4. `packages/core/src/lib/api-client.ts`: rule 3's options without the `axios` path.
5. `packages/ui/src/components/form/**`: rule 3's options without the `@tanstack/react-form` path.

In both modes, rule 2 is the Feature's Boundary override. `noRestrictedImports` only sees the import string and globs can't capture the importer's Feature, so no single rule can say "only your own Feature": each Feature needs its own. Rule 1 fails closed: a new Feature's imports of its own files fail until its rule 2 override exists. Before merging, note every Feature folder that the existing config gave no rule 2 override, for the Violation report. Tell the user to re-run setup after adding a Feature.

### Generated files

In both modes, append two more overrides after the ones above. They only turn rules off and never set `noRestrictedImports`, so boundary rules still apply. Let `P` be the Primitives folder and `U` the `cn` helper file, as paths relative to `C`:

- `P`: in-app, `primitivesPath` with `@/` mapped to `S/` (such as `@/components/ui` to `S/components/ui`). In package mode, `packages/ui/src/components/ui`.
- `U`: in-app, `aliases.utils` from `components.json` mapped the same way plus `.ts`, or `S/lib/utils.ts` with no `components.json`. In package mode, `packages/ui/src/lib/utils.ts`.

1. `P/**`: `style.useImportType`, `style.useNamingConvention`, `style.useFilenamingConvention` and the Tailwind sort rule (`nursery.useTailwindSortedClasses`, or `nursery.useSortedClasses` on the fallback) set to `"off"`.
2. `U`: `performance.noBarrelFile` set to `"off"`. Skip it when `U` doesn't exist.

## Merge

With no config file, write the built config.

With one, merge key by key and edit the existing file in place. Change only the keys we set: every comment, key order, indentation, quote and trailing-comma choice elsewhere stays as it was. Never reformat the file and never run `biome format` on it.

- Every key the built config sets takes our value. Each place where the old value differed is a Config conflict. Compare rule values by level: a bare `"x"` equals `{ "level": "x" }` with no other keys, so `"off"` against `{ "level": "off" }` is no Config conflict; leave the user's text there untouched. Record it as `path: old -> new`, such as `linter.rules.suspicious.noConsole: "off" -> "error"`. If the old value has a comment on its line or the line above, keep the comment and quote it: `linter.rules.suspicious.noConsole: "off" -> "error" (comment: "we log in dev")`.
- `files.includes`: add each of our entries that is missing, keeping the user's entries. Build output and the generated route tree are never linted.
- Keys we don't set stay as they are: formatter, other `files` keys, vcs, javascript, assist, other rules.
- A value we replace goes in the same place. A key the file lacks goes after the last member of its parent object, written expanded (one key per line) at the file's own indent unit. Match the file's comma style: if the parent's members end in a trailing comma, so does the new one.
- `noRestrictedImports`: rebuild it from `R`. Keep each user `paths` entry whose key we don't set and each user `patterns` entry that isn't one of ours, and add them after our entries in the base rule and in every override we write. A user `paths` entry for a key we set is a Config conflict.
- `overrides`: an existing override whose `includes` equals one we generate is replaced and is a Config conflict if it differed. Our overrides come first, in the order above, and every other override follows them in its original order, so a user override still wins over ours. Move a user override as a whole block, with its comments. If a kept override sets `noRestrictedImports`, it replaces our options for its files; report it as a Config conflict.

Report every Config conflict to the user before writing, in step 5 of SKILL.md (Show drafts), and again in the summary.

## Prove the rules work

After writing:

1. Run `biome lint --reporter=json` from `C` on `S` (in package mode, on `apps` and `packages`) and keep the diagnostics as the baseline (category, file and line). Biome marks the JSON reporter experimental: if its output doesn't parse or has no `diagnostics` list with `category` and `location.path` on each entry, switch to the default reporter (run without `--reporter`) and read each diagnostic's header line, `<file>:<line>:<col> lint/<group>/<rule>`. Use the reporter chosen here for every later run. If JSON fails in a later run, switch to the default reporter and start again from this step, so no step compares JSON results with text ones.
2. Plant two temporary Features. In-app: `C/S/features/zz-probe-a/probe.ts` and `C/S/features/zz-probe-b/probe.ts`. Package mode: `packages/features/zz-probe-a/probe.ts` and `packages/features/zz-probe-b/probe.ts`. Probe b holds `export const probeB = 1`. Probe a holds:

   ```ts
   import axios from 'axios'
   import { probeB } from '@/features/zz-probe-b/probe'

   export const probeA = [axios, probeB]
   ```

   The same import works in package mode.
3. Run Biome again. Pass when it reports `lint/style/noRestrictedImports` on both import lines of probe a. If either is missing, the config is wrong: fix it and repeat.
4. Delete both probe folders and run Biome again. Pass when the diagnostics are the same set as the baseline (same category, file and line). The baseline may hold errors already in the project; report their count by rule in the summary.

Delete the probe folders before moving on, also when a check fails: none may remain.
