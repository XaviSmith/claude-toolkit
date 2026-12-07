# claude-toolkit

A Claude Code plugin, `toolkit`, and the marketplace it installs from, `workflow-tools`. Together they hold shared review agents, team skills and guardrail hooks. They're used across [studio-booking](https://github.com/<github-user>/studio-booking) and [resume-mcp](https://github.com/<github-user>/resume-mcp), so local Claude sessions and CI follow the same rules in every repo.

## What's inside

| Piece | Kind | What it does |
| --- | --- | --- |
| `reviewer` | Agent (Read, Grep, Glob only) | Reviews changed files against the issue or spec, and reports only correctness gaps and missing tests |
| `security-reviewer` | Agent (Read, Grep, Glob only) | Checks authorization, data separation between tenants, secrets, injection and webhooks |
| `/toolkit:review` | Skill | Runs both agents over a pull request, a branch or a patch file; with `--comment`, posts inline comments |
| `/toolkit:release` | Skill | Picks the next version from Conventional Commits, updates the changelog, commits and tags, and stops before pushing |
| `/toolkit:write-adr` | Skill | Numbers and drafts an architecture decision record, and updates the index |
| `/toolkit:pr-description` | Skill | Writes a pull request title and body with test evidence and a note on how AI helped |
| `/toolkit:guardrail-log` | Skill | Records each new guardrail, and what went wrong before it existed, in `docs/ai-workflow.md` |
| Guardrail hook | `PreToolUse` hook | Blocks force-pushes (and lease pushes to `main` or `master`) and edits to `.env` files |

Repos add their own rules on top, such as studio-booking's rule that migrations which have already run can't be edited.

## Install in a repo

```bash
claude plugin marketplace add <github-user>/claude-toolkit --scope project
claude plugin install toolkit@workflow-tools --scope project
git add .claude/settings.json
git commit -m "chore: install claude-toolkit"
```

Installing at project scope records the plugin in `.claude/settings.json`. Each person who clones the repo then runs the same two commands once.

The guardrail hook runs with Node.js, which these repos already need.

## Use in CI

AI review on pull requests labeled `ai-review`, using [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions):

```yaml
name: AI review
on:
  pull_request:
    types: [labeled]

jobs:
  review:
    if: github.event.label.name == 'ai-review'
    runs-on: ubuntu-latest
    timeout-minutes: 15
    concurrency:
      group: ai-review-${{ github.event.pull_request.number }}
      cancel-in-progress: true
    permissions:
      contents: read
      pull-requests: write
      issues: read
      id-token: write
    steps:
      - uses: actions/checkout@v5
      - uses: anthropics/claude-code-action@v1
        with:
          claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          plugin_marketplaces: https://github.com/<github-user>/claude-toolkit.git
          plugins: toolkit@workflow-tools
          prompt: /toolkit:review --comment ${{ github.repository }}/pull/${{ github.event.pull_request.number }}
          claude_args: >-
            --max-turns 20
            --allowedTools "mcp__github_inline_comment__create_inline_comment,Bash(gh pr view *),Bash(gh pr diff *),Bash(gh issue view *)"
```

Check the action's documentation for its current inputs before copying this.

## Develop

```bash
node --test tests/*.test.mjs                      # guardrail hook tests, no dependencies
claude plugin validate . --strict                 # the marketplace
claude plugin validate plugins/toolkit --strict   # the plugin and its files
claude --plugin-dir plugins/toolkit               # try changes in a session; /reload-plugins after edits
claude plugin eval plugins/toolkit --scaffold     # behavior evals, before a release
```

CI runs the tests and both validations on every pull request. The evals call the model and count against your Claude plan, so they run before releases rather than in CI.

| Eval case | Checks that |
| --- | --- |
| `review-flags-missing-policy` | A new table without a row-level security policy is reported as blocking |
| `review-clean-change` | A change that follows the rules gets no invented blocking findings |
| `write-adr-next-number` | A new decision record gets the next number and is added to the index |

Release with `/toolkit:release`, which bumps the version in `plugins/toolkit/.claude-plugin/plugin.json` and tags it with `claude plugin tag`.

## Layout

```
.claude-plugin/marketplace.json     the workflow-tools marketplace
plugins/toolkit/
  .claude-plugin/plugin.json        name, description, version
  agents/                           reviewer, security-reviewer
  skills/                           review, release, write-adr, pr-description, guardrail-log
  hooks/hooks.json                  runs scripts/guard.mjs before Bash and file edits
  scripts/guard.mjs                 the guardrail, Node.js built-ins only
  evals/                            behavior eval cases
tests/                              tests for the guardrail
docs/                               decisions and the guardrail log
```

## Design notes

See [docs/adr](docs/adr/). In short: the plugin holds only what every repo shares, the agents can't edit code, and each repo keeps its own specific rules.

## License

[MIT](LICENSE)
