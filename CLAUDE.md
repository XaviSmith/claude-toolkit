# claude-toolkit

This repo holds a Claude Code plugin, `plugins/toolkit`, and the marketplace that lists it, `.claude-plugin/marketplace.json`, named `workflow-tools`.

## Commands

- `node --test tests/*.test.mjs`: tests for the guardrail hook script
- `claude plugin validate . --strict` and `claude plugin validate plugins/toolkit --strict`: run both before every commit
- `claude --plugin-dir plugins/toolkit`: load the plugin in a session to try a change, or to use its own skills here; run `/reload-plugins` after edits
- `claude plugin eval plugins/toolkit --scaffold`: behavior evals. They use plan usage, so run them before a release, not on every change

## Rules

- The plugin holds only what every repo shares. Repo-specific skills, agents and hooks belong in those repos.
- Agents get only the Read, Grep and Glob tools.
- Hook scripts use Node.js built-ins only, with no npm dependencies. Every rule a hook enforces has a test in `tests/`.
- The version lives only in `plugins/toolkit/.claude-plugin/plugin.json`, never in the marketplace entry. Release with `/toolkit:release`.
- A new or changed guardrail gets a row in `docs/ai-workflow.md` through `/toolkit:guardrail-log`.
- Changing anything a record in `docs/adr/` covers starts with `/toolkit:write-adr`.
- Never commit `plugins/toolkit/evals/results/`.
- Small pull requests with Conventional Commit messages. Never push to `main`.
