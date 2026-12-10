---
name: ask-hasbii-frontend
description: Ask which frontend skill to run next, or how this project's frontend Rule docs say something should be done.
disable-model-invocation: true
---

# Ask Hasbii (frontend)

Answer the user's question. This skill is **read-only**: it reads and answers, and every change is left to the user or to the skill it points at.

The summaries below are for orientation. Before stating what a skill does, read its SKILL.md; before stating a rule, read the Rule doc. Quote or cite the file you answered from.

## 1. Read the project's state

- Is there a frontend app? Search for `vite.config.*` outside `node_modules`.
- Does `docs/agents/frontend/` hold Rule docs? A Rule doc is a file there that starts with a stamp line `<!-- frontend-rules: <topic> v<N> -->`; unstamped files (such as `violations.md`) are not Rule docs.
- Read `docs/agents/frontend/setup.json` (the **Setup answers**) if it exists: it records the project's choices (package manager, schema library, Feature placement…) that shape the answer. With `answers` but no `templates` key, Bootstrap ran and Setup hasn't yet.

Done when you know which row of the route table in step 2 the project sits on.

## 2. Route

| Project state | Next skill |
|---|---|
| No frontend app | `/bootstrap-frontend-app` |
| App, no Rule docs | `/setup-frontend-rules` |
| A Rule doc's stamp is below the same template's stamp in the installed `setup-frontend-rules` skill (its `templates/rules/`, in the same skills folder as this skill) | re-run `/setup-frontend-rules` to update it |
| Rule docs present and current | answer from them (step 3) |

When `setup-frontend-rules` isn't installed, staleness can't be checked: say so, and treat the Rule docs as current.

If the question was only "what do I run next?", answer with the row and stop.

## 3. Answer a "how should I do X?" question

Pick the Rule doc for the topic from the stamped files in `docs/agents/frontend/`. Read it, and answer in its vocabulary (Feature, Shared layer, App layer, Primitive, Form kit, Data effect, UI effect, Error surface).

- **No Rule docs yet**: answer from the matching template in `setup-frontend-rules/templates/rules/` if that skill is installed, and label the answer _generic: not yet rendered for this project_. Still give the route from step 2.
- **The rules don't cover it** (a chart library, an animation choice): say the Rule docs are silent, then give an opinion labelled _opinion, not a rule_.
- **The code disagrees with the Rule doc**: the Rule doc wins. Name the mismatch you saw with file and line; this is a spot check of the code the question touches. For a full audit, point at the Violation report from `/setup-frontend-rules`.

Done when every claim in the answer traces to a file you read or carries the _opinion_ label.

## Optional outside skills

Suggest these only when the question calls for them, and say "if installed". The answer must stand without them.

- Shaping a feature before building it: `/grill-with-docs`, then `/to-spec` and `/implement` (mattpocock-skills).
- A hard bug: `/diagnosing-bugs` (mattpocock-skills).
- Motion, edge-case data, layout shift: `/animate`, `/break-ui`, `/fix-layout-shift` (emil).
- Building from a Figma design: `/figma-design-to-code` (figma).
