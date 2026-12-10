# setup-frontend-rules

Gives your coding agent a written set of frontend conventions for a **Vite + React + shadcn/ui** project, plus the lint config and starter files that back them up.

You run it by hand, once per project. Agents never start it on their own. Run it again later to update docs that have fallen behind.

## Install

```sh
npx skills@latest add has-bii/skills --skill=setup-frontend-rules
```

## Usage

In your project, run:

```
/setup-frontend-rules
```

The skill:

1. **Detects** what it can: package manager, schema library, icon library, shadcn base, apps and workspace scope.
2. **Asks** about each open choice, one question at a time, with the detected value as the default:
   - **Repo topology**: one frontend app or several.
   - **Feature placement**: Features inside the app, or each Feature as its own workspace package.
   - Schema library (zod/valibot), package manager, icon library, responsive approach, reduced motion, e2e base URL.
3. **Checks** your installed versions and lists missing dependencies.
4. **Shows every draft** and waits for your approval before writing anything.
5. **Writes** the files below, proves the Biome boundary rules fail on planted bad imports, and posts a summary.

Fixed choices that it doesn't ask about: TanStack Router, Query and Form, axios, Tailwind with `cn()` and CVA, shadcn/ui, Zustand, React Compiler, Vitest, React Testing Library, MSW, Playwright and Biome.

### Re-running

Your answers are saved as **Setup answers** in `docs/agents/frontend/setup.json`. A re-run only asks new questions, and it only offers updates for Rule docs whose template version is newer. Each update is shown as a diff for you to approve. Re-run it after adding a Feature so the Feature gets its own lint boundary and config files.

## What it writes

| File | What it is |
|---|---|
| `docs/agents/frontend/*.md` | Eight **Rule docs**: project structure, project standards, API layer, state, forms, components and styling, error handling, testing. Each one says how code must look, never how to work, so they pair with any workflow skill. |
| `biome.json` | Lint rules, including one **Boundary override** per **Feature** so a Feature can't import another Feature. Merged into an existing file, never replaced. |
| **Scaffold files** | Shared code and config the Rule docs rely on: API client and error helpers, test utilities and MSW server, Playwright auth setup, and per-package tsconfig/vitest config in workspaces. Only created when missing. |
| `CLAUDE.md` or `AGENTS.md` | A `## Frontend rules` section telling the agent which Rule doc to read before which task. |
| `docs/agents/frontend/setup.json` | The Setup answers. |
| `docs/agents/frontend/violations.md` | In an existing project only: where the current code breaks the rules. No code is changed. |

## Before and after

### Your project

Before:

```
my-app/
├── CLAUDE.md
├── package.json
├── components.json
└── src/
    ├── components/ui/      # shadcn Primitives
    └── main.tsx
```

After (in-app placement):

```
my-app/
├── CLAUDE.md               # + "## Frontend rules" pointer
├── biome.json              # + Feature boundaries
├── playwright.config.ts
├── e2e/auth.setup.ts
├── docs/agents/frontend/
│   ├── project-structure.md
│   ├── project-standards.md
│   ├── api-layer.md
│   ├── state.md
│   ├── forms.md
│   ├── components-styling.md
│   ├── error-handling.md
│   ├── testing.md
│   ├── setup.json
│   └── violations.md
└── src/
    ├── components/ui/
    ├── lib/api-client.ts, api-error.ts
    ├── setup/auth.ts
    ├── testing/server.ts, setup-tests.ts, test-utils.tsx
    └── main.tsx
```

### Your agent's code

Ask for "a form to create a user". **Before**, each agent invents its own pattern: `useState` per field, hand-wired inputs, a `fetch` in the submit handler, errors in `console.log`.

```tsx
export function CreateUser() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  return (
    <form onSubmit={async (e) => {
      e.preventDefault()
      await fetch('/api/users', { method: 'POST', body: JSON.stringify({ name, email }) })
    }}>
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      <Input value={email} onChange={(e) => setEmail(e.target.value)} />
      <Button>Create</Button>
    </form>
  )
}
```

**After**, it reads `forms.md` and builds the form from the **Form kit** with the endpoint's schema, the Feature's mutation hook and the shared error handling:

```tsx
export function CreateUserForm({ onCreated }: CreateUserFormProps) {
  const createUser = useCreateUser()
  const form = useAppForm({
    defaultValues,
    validators: {
      onChange: createUserInputSchema,
      onSubmitAsync: async ({ value }) => {
        try {
          await createUser.mutateAsync(value)
        } catch (error: unknown) {
          return toFormError(error)
        }
      },
    },
    onSubmit: () => {
      toast.success('User created')
      onCreated()
    },
  })

  return (
    <form.AppForm>
      <form.Form>
        <form.AlertForm />
        <form.AppField name="name" children={(field) => <field.TextField label="Name" showAsterisk />} />
        <form.AppField name="email" children={(field) => <field.TextField label="Email" type="email" showAsterisk />} />
        <form.SubmitButton label="Create" />
      </form.Form>
    </form.AppForm>
  )
}
```

The same goes for every session and every agent, and Biome catches the boundary breaks that slip through.

## Glossary

- **Rule doc**: a markdown file of rules for one topic.
- **Feature**: a self-contained unit of domain code. Features never import each other.
- **Scaffold file**: a file the Rule docs depend on. Created once, never overwritten.
- **Form kit**: the shared field and form components every form is built from.

See [GLOSSARY.md](../../GLOSSARY.md) for the full list.
