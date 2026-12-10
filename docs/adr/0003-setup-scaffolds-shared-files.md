# Setup scaffolds Shared files but never overwrites them

"Rules only" applies to Rule docs: they say how code must look, never how to work. The Setup skill still writes the Scaffold files those docs depend on (Form kit, `api-error.ts`, error components, test utilities, Playwright config), because a doc that says "use `useAppForm` from the Form kit" doesn't help a project that has no Form kit. Scaffold sources ship inside the skill (adapted once from a reference project), so the skill runs without depending on anything outside it.

Setup only creates a Scaffold file when it's missing. Existing files are never changed. They're listed in the Violation report instead, keeping #1's rule that setup doesn't refactor existing code.

## Consequences

- Scaffold files carry a `// frontend-rules: <file> v<N>` stamp like Rule docs, but re-runs don't update them. They belong to the project once written.
