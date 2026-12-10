# Bootstrap is a separate skill that runs before Setup

Run in an empty repo, the Setup skill used to make up an `apps/web` and write Rule docs for an app that didn't exist. Preflight had no installed versions to read. Creating the app has been moved into its own Bootstrap skill, which runs first, rather than becoming a "step 0" inside Setup. Bootstrap runs installs and network calls through the official CLIs, which is a different kind of work from writing docs and config, and teams may want one without the other.

Each skill checks the same single fact before starting, which is whether any `vite.config.*` exists. Bootstrap refuses when one does, and Setup refuses when none does. Exactly one of the two applies to any repo. Neither skill starts the other.

Bootstrap does not write the project files itself. It runs each tool's CLI for the part that tool owns:
- a workspace written by hand, only when the Repo topology is several frontends or the Feature placement is package per feature
- `@tanstack/cli create --router-only` for the app
- `shadcn init` for the UI kit (`shadcn add` with a hand-written `components.json` for `packages/ui`, where `init` finds no framework)

`shadcn init --monorepo` was rejected because it creates its own app, which would then be thrown away. TanStack Start was rejected because the stack is Router-only.

## Consequences

- A new project runs two skills by hand: Bootstrap, then Setup.
- Bootstrap asks the layout questions (package manager, Repo topology, Feature placement) and saves them to the Setup answers. Setup detects them and doesn't ask again.
- An existing root `package.json` or workspace (for example, a backend) is kept, and the app is added to it.
- Bootstrap commits the CLI output before Setup runs, so generated code and rule changes are separate commits.
- The CLI commands in Bootstrap must be checked in a temporary folder whenever the CLIs change, because some of their behaviour inside workspaces is not documented.
