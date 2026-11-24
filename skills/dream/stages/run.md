# Run

Build the milestones wave by wave until all are done, the budget is hit, or
nothing can run without the user. Set plan.md Status to running.

## Baseline

In the dream worktree, run the suite and lint once and record pre-existing
failures in the Run log. Integration runs compare against it.

## The loop

1. **Ready set:** pending milestones whose dependencies are done and that no
   open decision blocks.
2. **Nothing ready?** If decisions are queued, go to ⏸ decisions below. If every
   milestone is done, read [finish.md](finish.md) now. If the budget is spent,
   set Status to stopped (budget) and read [finish.md](finish.md) now.
3. **Prepare the wave.** Commits mode: take up to the parallel cap. For each,
   create its worktree — `<location>/dream-<slug>-m<N>` on branch
   `forge/dream-<slug>-m<N>` from the dream branch's HEAD. A wave of one may
   work in the dream worktree directly. No-commits mode: one milestone, in the
   dream worktree.
4. **Dispatch.** Claude Code: call the Workflow tool with `scriptPath` set to
   the absolute path of [../workflow/wave.js](../workflow/wave.js) and `args`:

   ```json
   {"slug": "<slug>", "plan": "<abs path to plan.md>",
    "guide": "<abs path to stages/milestone.md>", "gitMode": "commits",
    "milestones": [{"id": "M2", "title": "…", "worktree": "<abs path>",
                    "branch": "forge/dream-<slug>-m2",
                    "decisions": "<answered decisions this milestone needs, or empty>"}]}
   ```

   It builds each milestone in parallel and has an independent agent check each
   one that finishes. Without the Workflow tool: per milestone, one subagent
   with the same brief (read [milestone.md](milestone.md) and follow it), then
   one checking subagent, serially.
5. **Take the results.**
   - *done, check agrees* — commits mode with its own branch: merge it into the
     dream branch from the dream worktree (`git merge --no-ff`), then remove the
     milestone's worktree and branch. On a conflict, `git merge --abort` and set
     the milestone back to pending with a note to rebuild on the new HEAD; it
     reruns next wave, alone.
   - *done, check disagrees* — treat as failed, with the check's problems.
   - *blocked* — add its decision to the Decision queue as `Q<n> · blocks M<n>`;
     status blocked. Its worktree stays for the rerun.
   - *failed* — rerun once next wave with the failure and the check's problems
     as a hint. A second failure becomes a queued decision: retry with
     direction, drop the milestone, or stop.
6. **Integrate.** In the dream worktree, run the suite and lint against the
   baseline. Fix any new failure there (commits mode: commit it as
   `forge(dream/<slug>): integrate wave <w>`); if it won't fix, queue it.
7. **Record.** Update plan.md — statuses, each Result, the Run log line, budget
   used — and in commits mode commit it. Announce the wave in one line. Loop.

## ⏸ Decisions

When nothing else can run: present each queued decision with what it blocks and
any work already done toward it, then ask through AskUserQuestion — Rule 6 form,
recommended first, up to 4 per call. Move answers into the Decision log, unblock
their milestones (back to pending, with the answer in their `decisions`), set
Status to running, and continue the loop.

A user can also answer between sessions: `/forge:dream resume` reads the queue
and asks before continuing.
