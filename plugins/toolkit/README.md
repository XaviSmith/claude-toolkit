# toolkit

Shared review agents, team skills and guardrail hooks for Claude Code.

Install it from the `workflow-tools` marketplace:

```
/plugin install toolkit@workflow-tools
```

- **Agents:** `toolkit:reviewer`, `toolkit:security-reviewer` (read-only)
- **Skills:** `/toolkit:review`, `/toolkit:release`, `/toolkit:write-adr`, `/toolkit:pr-description`, `/toolkit:guardrail-log`
- **Hook:** blocks force-pushes and edits to `.env` files

See the [repository README](../../README.md) for setup, CI usage and development.
