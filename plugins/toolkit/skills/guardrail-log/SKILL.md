---
name: guardrail-log
description: Record a new or changed guardrail, such as a hook, permission rule, CLAUDE.md rule, lint rule or agent check, in the guardrail log in docs/ai-workflow.md, with what went wrong before it existed. Use whenever a guardrail is added or changed.
---

# Guardrail log

Every guardrail in this repo has a story: the problem it was added to prevent. This skill records that story.

## 1. Get the facts

You need three things. If the conversation doesn't make one of them clear, ask the user. Never invent an incident.

- **What went wrong:** the specific thing that happened, or nearly happened, such as "Claude edited an applied migration instead of adding a new one."
- **The guardrail:** what was added or changed, such as "A PreToolUse hook blocks edits to existing files in `migrations/`."
- **Where it lives:** the file paths, such as `.claude/settings.json` or `hooks/hooks.json`.

## 2. Add the row

In `docs/ai-workflow.md`, find the table under `## Guardrail log`:

```
| Date | What went wrong | Guardrail added | Where |
| --- | --- | --- | --- |
```

- Add a row at the bottom, with today's date as `YYYY-MM-DD`.
- Keep each cell to one sentence. Put paths in backticks.
- If the table only has the placeholder row (`No entries yet`), replace that row.
- If the file or the section doesn't exist, create the section with the header above, under a `## Guardrail log` heading at the end of the file.

## 3. Confirm

Show the new row, and remind the user to commit it with the guardrail itself, so the history shows them together.
