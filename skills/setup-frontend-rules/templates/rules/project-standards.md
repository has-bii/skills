<!-- frontend-rules: project-standards v1 -->
# Project standards

Rules for how code is written: names, functions, types, exports, and comments. These describe how code must look, not how to work.

## Stack

Use these libraries and no alternatives for the same job: TanStack Router, TanStack Query, axios, TanStack Form, {{schemaLib}}, Tailwind with `cn()` and CVA, shadcn/ui, {{iconLib}}, Zustand, React Compiler, Vitest, React Testing Library, MSW, Playwright, Biome, and {{packageManager}}.

## Naming

- Files and folders are kebab-case: `user-avatar.tsx`, `use-session.ts`.
- Components and types are `PascalCase`. Don't prefix types with `I` or `T`.
- Functions and variables are `camelCase`. Hooks start with `use`.
- Module-level constants holding primitive config values are `SCREAMING_SNAKE_CASE`: `MAX_UPLOAD_SIZE`. Objects and arrays stay `camelCase`.
- Booleans start with `is`, `has`, `should`, or `can`: `isOpen`, `hasAccess`.
- Event props are `onX`. The functions that handle them are `handleX`.
- Schemas are `xSchema`, and their inferred type is `X`: `signInInputSchema` and `SignInInput`.

## Functions

- Components are function declarations. Everything else is a `const` arrow function: hooks, helpers, request functions, and callbacks.
- Object-shaped params always have a named `type`. Never write an object type inline in a signature.
- A function with two or more params takes one object param instead.
- A single primitive param may be typed inline: `(id: string)`.

```tsx
type UserAvatarProps = {
  user: User
  size?: AvatarSize
}

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  return /* ... */
}

type GetUsersArgs = {
  page: number
  search?: string
}

export const getUsers = ({ page, search }: GetUsersArgs) =>
  api.get('/users', { params: { page, search } })

export const useSession = () => useQuery(sessionQueryOptions())
```

- Declare the props type directly above its component, named `<Component>Props`.
- Type props on the parameter (`function X({ a }: XProps)`), never with `React.FC`.
- Destructure props in the signature.

## Types

- Use `type`, never `interface`.
- Never use `any`. Use `unknown` and narrow it.
- Never use the non-null assertion `!`. Handle the missing case.
- Never use `enum`. Use an `as const` object or a union of string literals.
- Never use `as` casts, except `as const`. If a cast can't be avoided, add a one-line comment with the reason.
- Import types with `import type { X }`.
- Derive types from schemas instead of writing them twice: `type SignInInput = {{schemaLib-infer}}<typeof signInInputSchema>`.
- `tsconfig` has `strict`, `noUncheckedIndexedAccess`, and `verbatimModuleSyntax` on.

## Exports

- Named exports only. Default exports are allowed only where a tool requires them (config files).
- No barrel files (`index.ts` that re-exports) and no `export * from`.

## Comments

**Write no comments.** Make code explain itself through names, small functions, and named types.

The only allowed comments are:
- a `biome-ignore` or `@ts-expect-error` comment, which always includes the reason
- a one-line *why* where correct code would look wrong (a workaround, an unavoidable cast)

When editing code:
- Leave existing comments as they are; never add to or extend one.
- Delete any comment your change makes wrong or unnecessary.
- Never leave commented-out code, `TODO`s, or comments that describe *what* the code does.

## Enforced by lint (Biome)

```jsonc
{
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedImports": "error",
        "noUnusedVariables": "error",
        "noChildrenProp": "off"
      },
      "suspicious": {
        "noExplicitAny": "error"
      },
      "performance": {
        "noBarrelFile": "error",
        "noReExportAll": "error"
      },
      "style": {
        "useFilenamingConvention": {
          "level": "error",
          "options": { "filenameCases": ["kebab-case"] }
        },
        "useNamingConvention": "error",
        "useConsistentTypeDefinitions": {
          "level": "error",
          "options": { "style": "type" }
        },
        "useImportType": {
          "level": "error",
          "options": { "style": "separatedType" }
        },
        "noEnum": "error",
        "noNonNullAssertion": "error",
        "noDefaultExport": "error"
      }
    }
  },
  "overrides": [
    {
      "includes": ["**/*.config.*", "**/routes/**"],
      "linter": { "rules": { "style": { "noDefaultExport": "off" } } }
    }
    // + the boundary noRestrictedImports overrides from project-structure
  ]
}
```

Every rule is an error, and there are no warnings.

Lint does **not** check these, so follow them yourself: components are function declarations and everything else is an arrow function, object params have named types, the two-or-more-params rule, the boolean prefixes and `handleX` names, and the comment rules.

## Before you finish

- [ ] New files and folders are kebab-case. Identifiers follow the naming rules.
- [ ] Components are function declarations with a `<Component>Props` type. Everything else is a `const` arrow.
- [ ] No inline object types in signatures. Functions with two or more params take one object.
- [ ] No `interface`, `any`, `!`, `enum`, or unexplained `as`.
- [ ] Named exports only. No barrels and no `export *`.
- [ ] No new comments except allowed ones. Stale comments removed. No commented-out code.
- [ ] `biome check` passes with no errors.
