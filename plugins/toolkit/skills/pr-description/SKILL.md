---
name: pr-description
description: Write a pull request title and description from the branch's commits and diff, including test evidence and a short note on how AI helped. Use when opening a pull request or when asked to describe a branch's changes.
argument-hint: "[--open]"
allowed-tools: Bash(git log *) Bash(git diff *) Bash(git rev-parse *) Bash(gh issue view *)
---

# Pull request description

Arguments: $ARGUMENTS

## 1. Gather

- Base branch: the repo's default branch, usually `main`.
- Commits: `git log <base>..HEAD --pretty=format:'%h %s%n%b'`.
- Changed files: `git diff --stat <base>...HEAD`.
- A linked issue, from the branch name (such as `12-add-invoices`) or a commit message (such as `#12`): `gh issue view 12`.

## 2. Title

Conventional Commit form, 72 characters or fewer: `feat(bookings): allow rescheduling up to the studio's cutoff`.

## 3. Body

```markdown
## Summary
Two or three sentences: what changed and why.

Closes #N

## Changes
- Grouped bullets, most important first

## How it was tested
- Commands run, and their results
- New or changed tests, by name
- Manual checks, if any

## Screenshots
Only for UI changes: before and after, desktop and narrow widths.

## How AI helped
One or two sentences: what Claude drafted, which agents or skills ran, and what was changed by hand after review.

## Notes for reviewers
Risks, migrations, follow-ups. Leave this heading out if there's nothing to say.
```

## 4. Rules

- Under "How it was tested", list only commands that ran in this session or that the user says they ran. Never claim tests passed otherwise.
- Leave out any section that would be empty, except Summary and How it was tested.

## 5. Output

- With `--open` in the arguments, and the GitHub CLI available: write the body to a temporary file, then run `gh pr create --title "<title>" --body-file <file>`, and share the pull request link.
- Otherwise, print the title and the body so the user can paste them.
