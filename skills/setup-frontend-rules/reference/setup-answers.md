# Setup answers

`docs/agents/frontend/setup.json` holds the Setup answers, the Preflight flags and the template version of each written Rule doc. This is the one list of its keys; the templates use the same names in `<!-- if -->` blocks and `{{x}}` placeholders.

## Keys

| Section | Key | Values | Set in |
|---|---|---|---|
| `answers` | `topology` | `single-frontend`, `several-frontends` | Ask |
| `answers` | `placement` | `in-app`, `package-per-feature` | Ask |
| `answers` | `schemaLib` | `zod`, `valibot` | Ask |
| `answers` | `packageManager` | `bun`, `pnpm`, `npm`, `yarn` | Ask |
| `answers` | `iconLib` | an icon package name, such as `lucide-react` | Ask |
| `answers` | `responsive` | `mobile-first`, `desktop-only` | Ask |
| `answers` | `reducedMotion` | `yes`, `no` | Ask |
| `answers` | `appRoot` | folder relative to the repo root, in-app only | Ask |
| `answers` | `scope` | npm scope such as `@acme`, package mode only | Ask |
| `answers` | `e2eBaseUrl` | URL of the seeded e2e environment | Ask |
| `answers` | `polymorphism` | `render`, `asChild` | Detect |
| `answers` | `primitivesPath` | import path of the shadcn Primitives, such as `@/components/ui` | Detect or Ask, see [scaffold.md](scaffold.md) |
| `preflight` | `queryClientQuery` | `yes`, `no` | [preflight.md](preflight.md) |
| `preflight` | `react19` | `yes`, `no` | [preflight.md](preflight.md) |
| `preflight` | `valibotStandardSchema` | `yes`, `no` | [preflight.md](preflight.md) |
| `preflight` | `msw` | `1`, `2`, `3` | [preflight.md](preflight.md) |
| `preflight` | `vitestProjects` | `yes`, `no` | [preflight.md](preflight.md) |
| `templates` | one key per written Rule doc topic | the version in its stamp | Write Rule docs |

## Example

```json
{
  "answers": {
    "topology": "single-frontend",
    "placement": "in-app",
    "schemaLib": "zod",
    "packageManager": "bun",
    "iconLib": "lucide-react",
    "responsive": "mobile-first",
    "reducedMotion": "yes",
    "polymorphism": "render",
    "primitivesPath": "@/components/ui",
    "appRoot": ".",
    "e2eBaseUrl": "http://localhost:5173"
  },
  "preflight": {
    "queryClientQuery": "yes",
    "react19": "yes",
    "valibotStandardSchema": "yes",
    "msw": "3",
    "vitestProjects": "yes"
  },
  "templates": {
    "project-structure": 1,
    "project-standards": 1,
    "api-layer": 1,
    "state": 1,
    "forms": 1,
    "components-styling": 1,
    "error-handling": 1,
    "testing": 1
  }
}
```

## Re-runs

Keep the existing answers and add the new ones. Keep the old version for each doc left alone or declined. Write `msw` in place of the older `msw2` and `msw3` keys: `msw3: yes` is `3`, else `msw2: yes` is `2`, else `1`. Write `topology` in place of the older backend values: `backend-one-frontend` is `single-frontend` and `backend-several-frontends` is `several-frontends`.
