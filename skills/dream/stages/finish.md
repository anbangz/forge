# Finish

Review the dream as a whole, show it working, and hand it over.

## Final review

Read [../../review/SKILL.md](../../review/SKILL.md) now and run it in build mode
with class=feature: the diff is the dream branch against its base
(`git diff <base-sha>...HEAD` in the dream worktree), the design is plan.md.
Run build's fix loop — at most 2 rounds — in the dream worktree; in commits
mode, commit the fixes as `forge(dream/<slug>): review fixes`.

## Demo

Show each Definition of done item holding: run the app, CLI, or the tests that
demonstrate it, with the command and result. For UI, screenshot the key screens
with Playwright if it's configured (save under `docs/dreams/<slug>/demo/`), or
say how to see them.

## Handoff

Set plan.md Status to finished (or keep stopped (budget)), commit it in commits
mode, then present:

1. **Judgment calls** — one-way-door findings first, each with why the door is
   one-way, the trade-off, and a recommendation; then any still-open queued
   decisions.
2. **What was built** — one line per milestone: status, commit, tests command →
   result; the final panel summary; the demo results.
3. **Decisions** — the Decision log, briefly.
4. **PR description**, ready to paste: build's handoff template, with a
   Milestones section (one line each) after Goal, and the charter's text
   architecture diagram as Flow.
5. **Where it is** — the dream worktree and branch, commits ahead of the base,
   and any milestone worktrees left (blocked or failed). Merging, pushing, and
   `git worktree remove` are the user's.
6. **Lessons** — gathered from the milestones; offer to add them to CLAUDE.md,
   AGENTS.md, or `.forge.md`, and write only on a yes.
