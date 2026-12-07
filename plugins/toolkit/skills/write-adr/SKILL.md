---
name: write-adr
description: Draft a new architecture decision record in docs/adr with the next number, and add it to the index. Use when a decision about the stack, design or conventions is made or reversed, or when asked to write an ADR.
argument-hint: "[short title of the decision]"
---

# Write an ADR

Arguments: $ARGUMENTS

## 1. Find the place

- Records live in `docs/adr/`. If the folder doesn't exist, create it with a `README.md` index (see step 5).
- The next number is the highest existing `NNNN-*.md` number plus one, padded to four digits.
- File name: `NNNN-short-title-in-kebab-case.md`.

## 2. Pick the template

Use the repo's own template if `docs/adr/0001-*.md` has a `## Template` section. Otherwise use [template.md](template.md).

## 3. Write it

- **Status:** `Proposed`, unless the user says the decision is already agreed, in which case use `Accepted`.
- **Date:** today, as `YYYY-MM-DD`.
- **Context:** the problem or constraint that forces a decision, with the facts it rests on.
- **Decision:** what was chosen, stated plainly.
- **Consequences:** what gets easier and what gets harder. Include both.
- **Alternatives considered:** each real option and the specific reason it lost.
- **Revisit if:** the signals that would reopen the decision.

Keep it under about 400 words. Facts that can change, such as prices, limits or versions, get an "as of <month year>" note and a link under `## Sources`.

Ask the user for anything you'd otherwise have to guess, such as why an alternative was rejected. Don't invent reasons.

## 4. Superseding an earlier record

When the new record replaces an earlier one, change only the old record's status line, to `Superseded by [N](NNNN-file.md)`. Leave the rest of the old record as it is.

## 5. Update the index

Add a row to the table in `docs/adr/README.md`:

```
| [N](NNNN-file.md) | Title | Proposed |
```

If the index doesn't exist yet, create it with this header:

```
| # | Decision | Status |
| --- | --- | --- |
```
