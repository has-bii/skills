# Glossary

**Rule doc**: A markdown file in a project's `docs/agents/frontend/` that contains only rules and conventions for one topic (project structure, API layer, state, forms, styling, error handling, testing, project standards). It says *how code must look*, never *how to work*, so it can be used alongside any workflow skill.
_Avoid_: rule skill, guide

**Rule template**: The source text a Rule doc is generated from. It lives inside the Setup skill and contains a section for each Concern option.

**Setup skill**: A skill a user runs by hand per project (agents never start it on their own). It asks about each open Concern, writes the Rule docs and lint config, and adds a pointer in AGENTS.md/CLAUDE.md. Re-running it updates Rule docs that have fallen behind. It needs an existing frontend app; with none, it stops and points to the Bootstrap skill.

**Bootstrap skill**: A skill a user runs by hand, before the Setup skill, to create a frontend project in a repo that has no frontend app yet. It uses the official tools' own CLIs (workspace, router app, UI kit) and saves its answers for the Setup skill to reuse.
_Avoid_: scaffold (that word means Scaffold file)

**Ask skill**: A skill a user runs by hand to ask questions: which skill to run next, or how a project's Rule docs say something should be done. It reads the source (a skill's SKILL.md, the project's Rule docs) before answering, and it never changes the project.
_Avoid_: router, helper

**Concern**: One technical decision area that has a library choice (forms, schema validation, client state, package manager…). A Concern is either *locked* (one option, no question) or *open* (setup asks). An open Concern's answer may be *detected* from the project and offered as the default.

**Primitive**: A generic UI building block from the project's UI kit (shadcn/ui in v1) that knows nothing about the domain. Feature components are built from Primitives.

**Feature**: A self-contained unit of domain code (a folder in the app, or a package in a monorepo). A Feature never imports from another Feature; code that several Features need lives in the Shared layer, and only the App layer combines Features.

**Boundary override**: A lint rule that applies to one Feature's code and lists what it may not import. Each Feature has exactly one.
_Avoid_: per-Feature override

**Shared layer**: Domain-free code that any Feature or app may use: Primitives, shared components, hooks, helpers, field schemas, types. It never imports Features or the App layer.
_Avoid_: common, utils

**App layer**: The code that belongs to one runnable frontend app: app setup, routes, env config, app-wide stores. It is the only layer that combines Features.
_Avoid_: shell, host

**Repo topology**: The shape of the repo the Setup skill is writing into: one frontend app or several. Whether a backend lives in the repo doesn't matter. Setup asks for it first and suggests a Feature placement based on the answer.

**Feature placement**: Where Features live: *in-app* (inside an app's source folder) or *package per feature* (each Feature is its own workspace package).

**Data effect**: What a mutation does to cached server data once it succeeds: invalidating or updating queries. It belongs to the mutation itself and runs wherever the mutation is used.

**UI effect**: What one particular screen does after a mutation: toast, navigate, reset a form, close a dialog. It belongs to the call site, not the mutation.

**Form kit**: The Shared set of field and form components that every form is built from. Feature forms use the kit and never wire Primitives into a form by hand.

**Error surface**: The place on screen where a failed action shows its error: the form's alert, an inline alert in an open dialog, or the route's error page. An action with no Error surface reports its error with a toast.

**Scaffold file**: A file the Setup skill writes because a Rule doc depends on it: Shared-layer source (the Form kit, the error helpers, test utilities) or the per-package config that makes the Rule docs hold (each package's tsconfig and test config, the workspace task runner config). Setup only creates a Scaffold file when it's missing and never overwrites one.

**Setup answers**: The saved record of everything the Setup skill asked, detected and rendered for a project. A re-run reads it so only new questions get asked.

**Preflight**: The step where the Setup skill checks the project's installed library versions, so that Rule docs and Scaffold files match what's actually installed.

**Violation report**: The list of places where an existing project breaks its Rule docs, written by the Setup skill without changing any code.

**Generated file**: A source file a tool wrote rather than the team: the shadcn Primitives and the `cn` helper file. Style rules don't apply to it, because the tool rewrites it and any style fixes would be lost. Boundary rules (what it may import) still apply.

**Config conflict**: A setting in the user's existing lint config that the Setup skill replaces with a different value. Every Config conflict is shown to the user before the config is written. It concerns the config file, never the code; problems in the code go in the Violation report.
_Avoid_: conflict, merge conflict
