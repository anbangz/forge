# Run

Build the milestones until all are done, the budget is hit, or nothing can run
without the user. There are no waves: a milestone starts the moment its
dependencies are merged, up to the parallel cap, and nothing waits on an
unrelated slow milestone. Set plan.md Status to running.

## Baseline

In the dream worktree, run the suite and lint once and record pre-existing
failures in the Run log. Every integration run compares against it.

## Dispatch

Claude Code: call the Workflow tool with `scriptPath` set to the absolute path
of [../workflow/run.js](../workflow/run.js) and `args`:

```json
{"slug": "<slug>", "plan": "<abs path to plan.md>",
 "guide": "<abs path to stages/milestone.md>", "gitMode": "commits",
 "dreamWorktree": "<abs path>", "dreamBranch": "forge/dream-<slug>",
 "worktreeRoot": "<abs path of the worktree location>", "parallel": 3,
 "builds": <build attempts left in the budget>, "done": ["M1"],
 "milestones": [{"id": "M2", "title": "…", "dependsOn": ["M1"],
                 "decisions": "<answered decisions it needs, or empty>",
                 "hint": "<why the last attempt failed, or empty>"}]}
```

Pass every pending milestone that no open decision blocks, dependencies and
all; the workflow does the scheduling:

- **Build** — each milestone, once its dependencies are done, gets its own
  worktree `<location>/dream-<slug>-m<N>` on `forge/dream-<slug>-m<N>`, made
  from the dream branch's HEAD at that moment, so it builds on its merged
  dependencies. It follows [milestone.md](milestone.md).
- **Check** — an independent agent confirms each acceptance criterion has a
  real test and the milestone's tests pass.
- **Merge** — one at a time, in finishing order: `git merge --no-ff` into the
  dream branch, resolving a conflict when both sides' intent is clear; then the
  integration run (full suite and lint against the baseline, small fixes
  committed); then the milestone's worktree and branch removed and plan.md's
  status, Result, Used, and Run log updated and committed. A failed integration
  is reverted.
- **Retry** — a failed build, a disagreeing check, an unresolved conflict, or a
  failed integration retries once, immediately, in the same worktree with the
  problem as a hint (a conflict: merge the dream branch in first). Every build
  and retry counts against the budget.

No-commits mode runs the same workflow with one milestone at a time in the dream
worktree, the check running the full suite, and no merge step.

Without the Workflow tool, schedule the same way by hand: launch every ready
milestone (up to the cap) as background subagents at once, each told to read
[milestone.md](milestone.md) and follow it; start each check as soon as its
build returns; merge as above, one at a time; and launch whatever a merge makes
ready without waiting for the rest.

## Take the results

The workflow returns when nothing more can start. Done milestones are already
merged and recorded. Then:

- *blocked* — add its decision to the Decision queue as `Q<n> · blocks M<n>`;
  status blocked. Its worktree stays for the rerun.
- *failed* (twice) — queue a decision: retry with direction, drop the
  milestone, or stop. Its worktree stays.
- *not started* — waiting on one of the above, or on the budget.

Update plan.md with these, commit it in commits mode, and announce the run in
one line. If every milestone is done, read [finish.md](finish.md) now. If the
budget is spent, set Status to stopped (budget) and read
[finish.md](finish.md) now. Otherwise go to ⏸ decisions.

## ⏸ Decisions

When nothing else can run: present each queued decision with what it blocks and
any work already done toward it, then ask through AskUserQuestion — Rule 6 form,
recommended first, up to 4 per call. Move answers into the Decision log, unblock
their milestones (back to pending, with the answer in their `decisions`), set
Status to running, and dispatch again.

A user can also answer between sessions: `/forge:dream resume` reads the queue
and asks before continuing.
