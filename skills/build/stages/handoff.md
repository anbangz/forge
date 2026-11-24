# Handoff

Close out the task. Scale it to the class: a small change gets items 2, 5,
and 6 in a few lines; a bug fix and a feature get all six.

1. **Judgment calls** — one-way-door findings first, each with why the door is
   one-way (who depends on it, what reversing it would take), the trade-off,
   and a recommendation.
2. **What was done** — class, conditional stages, the panel summary with
   auto-fixes, and the evidence: one line per run (command → result counts) for
   the new tests failing, the same tests passing, and each verify command. Paste
   full output only for something unexpected.
3. **design.md reconciled** — Status implemented, Progress reviewed, As built
   filled in. Skip without a design.md.
4. **PR description**, ready to paste, from the template below.
5. **Where it is** — the worktree path and branch, uncommitted. Committing,
   merging, and `git worktree remove` are the user's. Plus leftovers: prototype
   or exploit scratch paths (or confirmation they were removed) and pre-existing
   failures left untouched.
6. **Lessons** — anything this run learned about the repo that the next run
   would want (a command that needed a workaround, a flaky test, a convention
   the code didn't make obvious). Offer to add them to CLAUDE.md or AGENTS.md —
   or `.forge.md` for commands — and write only on a yes. Omit if none.

## PR description template

```markdown
## Goal
<one or two sentences>

## Flow
<the text flow tree from design.md, in a text block>

## One-way decisions
<each one-way door: the decision, then why it's one-way — who depends on it and
what reversing it would take; "none" if none>

## Requirements
<each verified requirement, with the tests that prove it>

## Tests
<the command and its result>

## Known gaps
<anything knowingly left undone; "none" if complete>
```
