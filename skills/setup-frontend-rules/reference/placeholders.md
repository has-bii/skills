# Rendering templates

Render every file in `templates/rules/` yourself, in this order. Work on the text in memory and write the result only after the user approves the drafts.

## 1. Strip template-only text

- If the template has text above its first `<!-- frontend-rules:` stamp line (a "Setup inputs" header, a `---` rule, an opening code fence), drop it. The stamp is line 1 of the rendered doc.
- Drop any "Notes for #10" paragraph and any closing code fence or `---` that follows the doc body.

## 2. Resolve `<!-- if -->` blocks

Block form:

```
<!-- if key=value -->
...kept or dropped...
<!-- end -->
```

Inline form: `text<!-- if key=value -->, extra<!-- end -->.`

- Keys are the Setup answers and Preflight flags listed in [setup-answers.md](setup-answers.md). Blocks are never nested.
- `value` may list alternatives with commas: `<!-- if packageManager=pnpm,bun -->` keeps the block when `packageManager` is `pnpm` or `bun`.
- When `key` equals `value` (or one of its alternatives), keep the content and delete only the two marker lines (or the two inline markers).
- Otherwise delete the markers and everything between them.
- A dropped block leaves no extra blank line: collapse runs of 2+ blank lines outside code fences to one.

## 3. Replace `{{x}}`

Replace each `{{name}}` with the Setup answer of that name (any answer can appear, such as `{{appRoot}}`, `{{scope}}` or `{{packageManager}}`). Derived helpers:

| Placeholder | in-app | package-per-feature |
|---|---|---|
| `{{shared}}` | `@` | `{{scope}}/core` |
| `{{ui}}` | `@` | `{{scope}}/ui` |
| `{{primitives}}` | `primitivesPath` (see [scaffold.md](scaffold.md)) | `{{scope}}/ui/components/ui` |

`{{feature}}` appears only in Scaffold files written once per Feature package. It renders as that Feature's folder name under `packages/features/`.

| Placeholder | zod | valibot |
|---|---|---|
| `{{schemaLib-infer}}` | `z.infer` | `v.InferOutput` |
| `{{schemaLib-parse s}}(x)` | `s.parse(x)` | `v.parse(s, x)` |

For `{{schemaLib-parse s}}(x)`, rewrite the whole call, including its argument list, into the shape in the table. The argument `x` runs to the matching closing parenthesis and may itself contain parentheses: `{{schemaLib-parse s}}(await api.get('/u', { params }))` becomes `v.parse(s, await api.get('/u', { params }))` for valibot.

## 4. Self-check

Search the rendered text for `{{` and `<!-- if`. Both must find nothing. `<!-- end -->` must not appear either. Fix the render and check again before showing drafts.
