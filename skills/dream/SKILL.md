---
name: dream
description: Run a forge dream — an ambitious, multi-milestone effort: explore directions, agree one charter, then build milestone by milestone (in parallel where independent) with a decision queue. User-invoked only.
disable-model-invocation: true
---

# Dream

For work too big for one `/forge:build`: a new app, a subsystem, a large
refactor. Align once, deeply, at the charter; then run unattended, milestone by
milestone, stopping only for decisions that are genuinely the user's.

## Kickoff

Read the ambition and the repo: `.forge.md`, CLAUDE.md or AGENTS.md, the README,
and the code in the area. Read [../build/stages/workspace.md](../build/stages/workspace.md)
now. build's Rules 1, 4, 6, 7, and 8 hold throughout — announce don't ask,
evidence at every claim, ask when you can't know, worktree only, choices
through AskUserQuestion.

The argument selects the mode:

- `<ambition>` — a new dream: explore → charter → run → finish.
- `status [slug]` — print the dream's plan.md summary (milestones and their
  status, the decision queue, budget used) and stop.
- `resume [slug]` — find the dream's worktree (`git worktree list`, branch
  `forge/dream-<slug>`; the only one if no slug), read its plan.md, and
  continue the run from where it stopped, starting with any answered decisions.

If the ambition fits in one `/forge:build` (one-page design, one test
contract), say so and suggest `/forge:build` instead, via AskUserQuestion.

## Flow

```text
explore ─▶ ⏸ direction ─▶ charter (+ mockups) ─▶ ⏸ charter
   └─▶ run: each milestone starts when its dependencies merge (up to the cap)
          ─▶ check ─▶ merge + integrate, one at a time ─▶ unblocks dependents
          └─ blocked? ─▶ decision queue ─▶ ⏸ decisions (when nothing else can run)
   └─▶ finish: full panel ─▶ demo ─▶ handoff
```

1. Read [stages/explore.md](stages/explore.md) now. ⏸ Stop for the direction
   (skipped when the ambition admits only one).
2. Read [stages/charter.md](stages/charter.md) now. ⏸ Stop at the charter.
3. Read [stages/run.md](stages/run.md) now and run the milestones.
4. Read [stages/finish.md](stages/finish.md) now.

## Stops

The flow waits at ⏸ direction, ⏸ charter, and ⏸ decisions, and for the
optional visual companion offer (made only when the screens are an open
question, and run only on the user's yes). Nowhere else: in the run, a
question goes to the decision queue and work continues on whatever doesn't
depend on it.

## Rules

1. **The charter is the contract.** Its one-way doors and milestone acceptance
   criteria are agreed; the run never changes them silently. A milestone that
   needs to change one is blocked, and the change is a queued decision.
2. **Queue, don't guess, don't stall.** A decision the charter and the repo
   can't settle is queued in Rule 6 form (build's) with what it blocks. Every
   milestone that doesn't depend on it keeps going.
3. **Every milestone proves itself.** A milestone is done only with its
   acceptance tests passing, the suite and lint green against the baseline, and
   an independent check agreeing. Every merge into the dream branch is
   followed by an integration run there.
4. **Budgets are hard.** Stop at the charter's budget (build attempts,
   retries included) and report; extending it is the user's call.
5. **plan.md is the state.** Update it after every merge, every run, and every
   decision, so
   `status` and `resume` work after any interruption.
