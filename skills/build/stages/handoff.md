# Handoff

Close out the task: report to the user, reconcile design.md, and produce a PR
description. forge made no git writes, so committing and opening the PR belong to
the user.

Present these five items, in order:

1. **Judgment calls**, one-way-door findings first, each with the trade-off and a
   recommendation.
2. **What was done:** classification, conditional stages, test cases with pass
   evidence, verification output, and the panel summary including auto-fixes.
   Paste the runs, trimmed to the relevant lines: the new tests failing on
   their assertions, the same tests passing, and each verify command. A
   "passes" claim without its command and output is not evidence.
3. **design.md reconciled:** Status set to implemented, As built filled in. Skip
   this item if the task had no design.md.
4. **A ready-to-paste PR description**, from the template below.
5. **Leftovers:** the locations of prototypes and exploit scratch files, or
   confirmation they were removed, plus any pre-existing failures left untouched.

## PR description template

```markdown
## Goal
<one or two sentences: what this change is for>

## Flow
<the Mermaid flow diagram from design.md>

## One-way decisions
<each one-way door on one line; "none" if there were none>

## Tests
<the test cases, then the command run and its output>

## Known gaps
<anything knowingly left undone; "none" if complete>
```

## Leftovers checklist

- [ ] Prototype directory (UI tasks): give the path, or confirm it was removed.
- [ ] Exploit scratch directories (security persona): give the paths, or confirm
      they were removed.
- [ ] Pre-existing failures: list them; they were left untouched.
