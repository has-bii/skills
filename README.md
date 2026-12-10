# skills

[![skills.sh](https://skills.sh/b/has-bii/skills)](https://skills.sh/has-bii/skills)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/has-bii/skills)](https://github.com/has-bii/skills/commits/main)

Agent skills for Claude Code, Codex and other agents that support [skills.sh](https://skills.sh).

## Skills

| Skill | What it does |
|---|---|
| [bootstrap-frontend-app](skills/bootstrap-frontend-app/README.md) | Creates a **TanStack Router + shadcn/ui** app with the official CLIs (pnpm or bun, single app or workspace) in a repo with no frontend yet. Run it before `setup-frontend-rules`. |
| [setup-frontend-rules](skills/setup-frontend-rules/README.md) | Writes frontend **Rule docs** (how code must look), a Biome config and **Scaffold files** for a Vite + React + shadcn project, then points `CLAUDE.md` or `AGENTS.md` at the docs. |
| [ask-hasbii-frontend](skills/ask-hasbii-frontend/README.md) | Answers **which skill to run next** and **how the project's Rule docs say to do something**. Read-only. |

## Install

```sh
npx skills@latest add has-bii/skills --skill=bootstrap-frontend-app --skill=setup-frontend-rules --skill=ask-hasbii-frontend
```

In a repo with no frontend app, run `/bootstrap-frontend-app` first. Then run `/setup-frontend-rules`. Ask `/ask-hasbii-frontend` any time you're unsure what's next or how a rule applies. Each skill's README covers usage and before/after examples.

## Security

Skills listed on skills.sh are audited by [Gen Agent Trust Hub, Socket and Snyk](https://skills.sh/audits). This repo's results show up at [skills.sh/has-bii/skills](https://skills.sh/has-bii/skills) once it's listed.

What the skills here do and don't do:

- **No bundled scripts or binaries.** Each skill is markdown instructions plus template files.
- **Nothing is written before you approve it.** `bootstrap-frontend-app` and `setup-frontend-rules` show every file they will create or edit and wait for your OK.
- **`ask-hasbii-frontend` is read-only.** It reads files and answers; it writes nothing.
- **Existing files are kept.** Scaffold files are only created when missing. `biome.json` is merged and the pointer section in `CLAUDE.md`/`AGENTS.md` is replaced in place, with diffs shown first.
- **No dependency installs in `setup-frontend-rules`.** Missing packages are listed with their install command for you to run.
- **`bootstrap-frontend-app` downloads and installs.** It runs `@tanstack/cli` and `shadcn` from npm and installs the app's dependencies with your package manager. That's the point of the skill, and the plan you approve lists every command.
- **Only one network call in `setup-frontend-rules`.** If Biome isn't installed, the skill runs it through your package manager's runner (`bunx`, `pnpm dlx`, `npx`, `yarn dlx`), which downloads it.

Found a problem? [Open an issue](https://github.com/has-bii/skills/issues).

## License

[MIT](LICENSE)
