---
name: review
description: Run the forge review panel (correctness, security, simplicity, UX) on the current diff. User-invoked only.
disable-model-invocation: true
---

# Review panel

Multi-persona review of a diff. Each persona is a fresh subagent. Repo files are
never edited or deleted by you or any persona; scratch work (a security
proof-of-concept, screenshots) lives under `mktemp -d` outside the repo.

## Inputs

- The diff: `git diff` plus untracked files from `git status`, unless the user
  named files, commits, or a branch. Called by build, the diff is the worktree's.
- design.md for this change, if given or one exists in the designs directory
  for this work.
- The user's stated intent, in their words.
- `.forge.md`'s `panel:` line, if any, which overrides the panel rules below.

## Mode

- **Standalone** (`/forge:review`): run the panel and present the triaged report
  — judgment calls first, one-way doors at the top, then clear findings with
  proposed fixes — and ask which to fix. Edit nothing: there are no verified
  requirements or tests guarding the fixes.
- **Called by build**: given `class=<feature|bugfix|small>` and the design.md
  path, return the triaged findings under exactly these two headings, and edit
  nothing — build runs the fix loop:

  `## Judgment calls` — one-way-door findings first, each with why the door is
  one-way (who depends on it, what reversing it would take), the trade-off, and
  a recommendation.
  `## Clear` — fixes that don't change agreed interfaces or flow.

## Choose the panel

| Class | Panel |
|---|---|
| feature | correctness, security, simplicity, UX |
| bugfix | correctness, security |
| small | simplicity, done inline — no subagent |
| standalone, no class | correctness, security, simplicity |

- Security joins any panel when the diff touches authentication or
  authorization, input handling, secrets, or crypto.
- UX joins only when the diff touches UI files.

Announce the panel in one line with the reason for each optional persona, and
restate it at the top of the report.

## Dispatch

Run the personas in parallel, one fresh subagent each:

- **Claude Code:** the Agent tool with `subagent_type` `forge:correctness`,
  `forge:security`, `forge:simplicity`, or `forge:ux`. The agent definitions
  carry the persona and the tool limits.
- **Elsewhere, or if those types aren't available:** a general subagent told to
  read its persona file first —
  [correctness](../../agents/correctness.md),
  [security](../../agents/security.md),
  [simplicity](../../agents/simplicity.md),
  [ux](../../agents/ux.md) — and to stay read-only as it says.

Give each only: the diff (or how to get it), the design.md path, and the stated
intent. For an inline simplicity pass, read
[../../agents/simplicity.md](../../agents/simplicity.md) and apply it yourself.

## Triage

Every finding comes as: severity · file:line · claim · evidence · proposed fix.

- *Clear:* a concrete defect with evidence whose fix doesn't change the agreed
  interfaces or flow.
- *Judgment call:* subjective, design-changing, disputed between personas, or
  **any one-way-door finding**.
- Merge duplicates across personas. Order judgment calls one-way doors first,
  then by severity.
