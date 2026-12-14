# How this repo uses Claude

This repo builds the plugin that the other repos use, and it's developed the same way: Claude Code writes and reviews changes on branches, CI validates them, and a person approves every merge. Load the plugin with `claude --plugin-dir plugins/toolkit` to use its own skills while working here.

Every guardrail has a story. Each hook or rule added to the plugin or this repo gets a row below, saying what went wrong before it existed.

## Guardrail log

| Date | What went wrong | Guardrail added | Where |
| --- | --- | --- | --- |
| 2026-12-14 | Nothing yet, but on a public repo anyone's `@claude` could spend the owner's Claude plan usage and Actions minutes, or steer a job that holds the Claude token and can push code. | `@claude` runs only when the owner asks on the owner's or Claude's own issue or PR, ignores other people's comments, and may run only the hook tests and the two strict plugin validations. | `.github/workflows/claude.yml` |
