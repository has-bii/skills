# Copy rule docs into the project instead of loading them from skills

The frontend rules are written into each project's `docs/agents/frontend/` by one Setup skill, and AGENTS.md/CLAUDE.md points to them. We chose this over shipping one skill per topic that loads at runtime. That way the rules work with any agent or workflow skill, are versioned in the project's git, and can be adjusted per project, without depending on a plugin being installed.

## Consequences

Copied Rule docs can fall behind the templates. Each doc carries a version stamp, and re-running the Setup skill shows a diff and updates it.
