# 1. One shared plugin for Claude Code setup across repos

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

Several repos need the same review agents, skills and guardrails. Copying `.claude/` folders between repos drifts quickly, and CI needs the same setup as local sessions.

## Decision

- Package the shared setup as one Claude Code plugin, `toolkit`, in `plugins/toolkit`.
- List it in a marketplace in the same repo. The marketplace is named `workflow-tools` rather than after the repo, to stay clear of the names Claude Code reserves for official Anthropic and Claude marketplaces.
- Each app repo installs the plugin at project scope, so the install is recorded in `.claude/settings.json` and committed.
- CI installs the same plugin through the GitHub Action's plugin inputs.
- The plugin holds only what every repo shares. Repo-specific skills, agents and hooks stay in each repo.
- Review agents get only Read, Grep and Glob, so Claude Code itself guarantees they can't edit code.
- Hook scripts use Node.js built-ins only, so installing the plugin needs no dependency install.
- The plugin is versioned in `plugin.json` and released with `claude plugin tag`. Tests and `claude plugin validate --strict` run on every pull request; the eval suite runs before each release.

## Consequences

- One change to a shared skill reaches every repo on its next plugin update.
- Local sessions and CI run the same review.
- Releases need a little discipline: bump the version, run the evals, tag.

## Alternatives considered

- **Copying `.claude/` into each repo:** simple at first, but the copies drift apart.
- **A git submodule:** awkward for contributors, and it doesn't use Claude Code's own install and versioning.

## Revisit if

A team needs separate plugins with different owners, or the shared surface grows large enough to split.

## Sources

- [Create a Claude Code plugin](https://code.claude.com/docs/en/plugins/create)
- [Marketplace reference](https://code.claude.com/docs/en/plugins/marketplace-reference)
- [Test plugins with evals](https://code.claude.com/docs/en/plugin-evals)
