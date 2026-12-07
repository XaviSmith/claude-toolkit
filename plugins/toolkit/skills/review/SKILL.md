---
name: review
description: Review a pull request, the current branch, or a patch file with the reviewer and security-reviewer agents, then report the findings or post them as inline pull request comments. Use when asked to review code, a branch, a patch or a pull request.
argument-hint: "[--comment] [pull request number, URL or owner/repo/pull/N | path to a .diff file]"
allowed-tools: Bash(git diff *) Bash(git log *) Bash(git rev-parse *) Bash(gh pr view *) Bash(gh pr diff *) Bash(gh issue view *)
---

# Review

Arguments: $ARGUMENTS

## 1. Work out what to review

- **A pull request** (a number, a URL, or `owner/repo/pull/N`): run `gh pr view <ref> --json title,body,baseRefName,headRefName,files` and `gh pr diff <ref>`.
- **A path to a `.diff` or `.patch` file:** read that file, and read the files it touches in the repository.
- **Nothing:** review the current branch against the default branch with `git diff origin/HEAD...HEAD`. If that fails, use `main`.

If the arguments include `--comment`, post the findings on the pull request (step 5). Otherwise, report them in the conversation (step 6).

## 2. Gather the intent

- The pull request title and description.
- A linked issue, if the description mentions one such as `#12` or `Closes #12`: `gh issue view 12`.
- Any records in `docs/adr/` that cover the areas the change touches.

If nothing says what the change is for, review it against the code alone, and say so in the report.

## 3. Run both reviewers

Delegate to the `toolkit:reviewer` and `toolkit:security-reviewer` agents in parallel. Give each one:

- The list of changed files.
- The diff.
- The intent from step 2.

## 4. Merge the findings

- Drop duplicates, keeping the clearer wording.
- Drop any finding that doesn't point to a specific file and line.
- Drop anything a formatter or linter would catch.
- Order the rest: blocking first, then should-fix.

## 5. With `--comment`: post on the pull request

- Post each finding as an inline comment on its line with `mcp__github_inline_comment__create_inline_comment`.
- If there are no findings, post nothing inline.
- Finish with a one-line summary in the conversation, such as `Posted 2 blocking and 1 should-fix comments.`

## 6. Without `--comment`: report

```
Review of <what was reviewed>
Blocking: N · Should fix: N

[blocking] path:line — finding
   Fix: suggestion
[should-fix] path:line — finding
   Fix: suggestion
```

If there are no findings, write `No blocking findings from reviewer or security-reviewer.`

## Rules

- Never edit files, approve, merge or push while reviewing.
- Never report a finding you can't point to in the code.
