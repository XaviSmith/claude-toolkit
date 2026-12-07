---
name: release
description: Prepare a release. Picks the next version from Conventional Commits, updates the changelog and version files, commits and creates the tag, then stops before pushing. Use when asked to cut, prepare or tag a release.
argument-hint: "[major|minor|patch]"
disable-model-invocation: true
---

# Release

Arguments: $ARGUMENTS

## 1. Check the starting point

- `git status --porcelain` is empty. If it isn't, stop and list the uncommitted files.
- You're on the default branch, and it matches its remote after `git fetch`. If not, stop and say why.

## 2. Collect the changes

- Last release tag: `git describe --tags --abbrev=0`. If there's no tag, use the first commit.
- Commits since then: `git log <tag>..HEAD --pretty=format:'%h %s'`.

## 3. Choose the version

An argument of `major`, `minor` or `patch` decides it. Otherwise:

| Commits since the last release include | Bump |
| --- | --- |
| A breaking change (`!` after the type, or `BREAKING CHANGE` in the body) | major, or minor while the version is below 1.0.0 |
| `feat` | minor |
| Only `fix`, `perf` or `refactor` | patch |
| Only `docs`, `chore`, `test` or `ci` | Ask whether to release at all |

## 4. Update the files

- **Version:** wherever this repo keeps it. For a Claude Code plugin, `version` in its `.claude-plugin/plugin.json`. For a package, `version` in `package.json` (`pnpm version <new> --no-git-tag-version`).
- **Changelog:** add a section at the top of `CHANGELOG.md`, creating the file if it doesn't exist:

```
## [x.y.z] - YYYY-MM-DD

### Features
- Description (abc1234)

### Fixes
- Description (def5678)

### Other
- Description (0a1b2c3)
```

Leave out empty headings. Rewrite each commit subject as a short sentence a reader would understand.

## 5. Commit and tag

1. Show the diff and the new version, and ask the user to confirm.
2. Commit: `chore(release): vX.Y.Z`.
3. Tag:
   - A Claude Code plugin: `claude plugin tag <plugin-directory>`, which creates `<name>--vX.Y.Z` after checking that `plugin.json` and the marketplace entry agree.
   - Anything else: `git tag -a vX.Y.Z -m "vX.Y.Z"`.

## 6. Stop before pushing

Don't push. Tell the user the command to run: `git push --follow-tags`, or `claude plugin tag <plugin-directory> --push` for a plugin.
