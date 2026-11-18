---
name: review
description: Run the forge review panel (correctness, security, simplicity, UX) on the current diff. User-invoked only.
disable-model-invocation: true
---

# Review panel

Multi-persona review of a diff. Each persona is a fresh subagent; no persona ever
edits the repo.

Hard rule for you and every subagent: repo files are never edited or deleted.
Scratch work (such as a security proof-of-concept) lives under `mktemp -d`
outside the repo, where Write and Edit are both fine.

## Inputs

- The diff: `git diff` plus untracked files from `git status` (the default when no
  scope is given). If the user named files or commits, review that scope instead.
  If git fails with an xcrun cache error (`couldn't create cache file … xcrun_db-…`),
  it's sandbox write-blocking, not a missing git: say so in the report and locate
  the change by comparing each file against its tests and callers (reading `.git`
  objects with Python also works).
- design.md for this change, if the user gives a path or one exists under
  `docs/designs/` for this work.
- The user's stated intent, in their words. Without a design.md, review against the
  diff and that intent.

## Mode

- **Standalone** (`/forge:review`): run the panel, present the triaged report —
  judgment calls first with one-way doors at the top, then clear findings with
  proposed fixes — and ask which to fix. Do not edit, create, or delete any file:
  there is no approved test contract guarding the fixes, so report fixes instead
  of applying them.
- **Called by build**: the orchestrator passes `class=<feature|bugfix|small>` and,
  if one exists, the design.md path. Run the panel, then return the triaged
  findings to the orchestrator in its reply, as two sections with these exact
  headings:

  ## Judgment calls
  (one-way-door findings first, each in the finding format, plus the trade-off and
  a recommendation)
  ## Clear
  (each in the finding format; fixes that don't change agreed interfaces or flow)

  Do not edit files in this mode either. The orchestrator runs the fix loop.

## Choose the panel

| Class | Panel |
|---|---|
| feature | correctness, security, simplicity, UX |
| bugfix | correctness, security |
| small | simplicity |

- Security joins any panel when the diff touches authentication or authorization,
  input handling, secrets, or crypto.
- UX joins only when the diff touches UI files.
- Standalone review with no class given means the full panel minus UX, plus the
  security rule above.

Announce the panel in one line, with the reason for each optional persona. Restate
that same panel line at the top of the final report.

## Dispatch

Dispatch one fresh subagent per persona, in parallel (Claude Code: the Agent tool;
OpenCode: the subagent tool). Give each subagent only:

1. the diff,
2. design.md, if present,
3. its persona file, by explicit instruction to read it now:
   Read [personas/correctness.md](personas/correctness.md) now — and likewise
   [personas/security.md](personas/security.md),
   [personas/simplicity.md](personas/simplicity.md),
   [personas/ux.md](personas/ux.md).
4. the instruction: read-only, report findings in the finding format below, no edits
   to the repo, and never use the Edit tool (scratch files go through Write).

Exception: the security persona may write proof-of-concept exploit tests only under
a temp directory outside the repo (`mktemp -d`) and must report that path.

## Finding format

severity (low, medium, or high) · file:line · one-sentence claim · evidence (repro
or exploit test, screenshot, or code quote) · proposed fix.

## Triage

Sort every finding:
- *Clear:* a concrete defect with evidence whose fix doesn't change the agreed
  interfaces or flow. (Auto-fixed by build's fix loop.)
- *Judgment call:* subjective, design-changing, reviewers disagree, or **any
  one-way-door finding**. Sent to the user.
- Duplicates across personas are merged.

Within the judgment calls, order one-way doors first, then by severity.
