# Glossary

**Rule doc**: A markdown file in a project's `docs/agents/frontend/` that contains only rules and conventions for one topic (project structure, API layer, state, forms, styling, error handling, testing, project standards). It says *how code must look*, never *how to work*, so it can be used alongside any workflow skill.
_Avoid_: rule skill, guide

**Rule template**: The source text a Rule doc is generated from. It lives inside the Setup skill and contains a section for each Concern option.

**Setup skill**: The one skill a user runs per project. It asks about each open Concern, writes the Rule docs and lint config, and adds a pointer in AGENTS.md/CLAUDE.md. Re-running it updates Rule docs that have fallen behind.

**Concern**: One technical decision area that has a library choice (forms, schema validation, client state, package manager…). A Concern is either *locked* (one option, no question) or *open* (setup asks).

**Primitive**: A generic UI building block from the project's UI kit (shadcn/ui in v1) that knows nothing about the domain. Feature components are built from Primitives.

**Feature**: A self-contained folder of domain code. A feature never imports from another feature; code that several features need lives in the shared layer, and only the app/routes layer combines features.
