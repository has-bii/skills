# ask-hasbii-frontend

Ask which frontend skill to run next, or how your project's frontend conventions say something should be done.

You run it by hand. It only reads. It never changes your project.

## Install

```sh
npx skills@latest add has-bii/skills --skill=ask-hasbii-frontend
```

## Usage

```
/ask-hasbii-frontend where should the toast go after saving a form?
```

The skill:

1. **Reads the project's state**: is there a frontend app, are there Rule docs, are they current?
2. **Routes**: no app → `/bootstrap-frontend-app`, no Rule docs or out-of-date ones → `/setup-frontend-rules`.
3. **Answers from the Rule docs** in `docs/agents/frontend/`, citing the file. If the rules are silent it says so and labels its own opinion. If your code disagrees with a rule, it points at the mismatch.

It may suggest outside skills (mattpocock-skills, emil, figma) when they fit, but works without any of them.
