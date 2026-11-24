---
name: build
description: Run the forge build flow (classify, design, test contract, implement, verify, review) for a task. User-invoked only.
disable-model-invocation: true
---

# Build

Run the forge flow for one task: classify it, follow that class's path, and end
with a review and a handoff.

## Kickoff

Read the task and the repo: `.forge.md`, CLAUDE.md or AGENTS.md, the README, and
the code the task touches. Never ask the user something the code can answer.
Then read [stages/workspace.md](stages/workspace.md) now: the config and the
worktree every write goes to.

The task text may carry options:

- `--auto` — autopilot. The design, requirements, root-cause, and quick-yes
  stops are announced and passed, not waited on. A stop still waits when the
  design has a one-way door or an open decision, when a requirement or test
  conflicts with the design, or when a loop runs out (Rule 5).
- `resume [path]` — continue an earlier feature run from its design.md (the
  path given, or the newest under the designs directory with Status agreed):
  enter the worktree it names and pick up after its Progress step.

## Classify

| Class | Path |
|---|---|
| Feature | Design → conditional stages → ⏸ design → requirements → ⏸ requirements → acceptance tests → implement test-driven → verify → full panel → handoff |
| Bug fix | Reproduce with a failing test → root cause → ⏸ root cause + fix → implement → verify → correctness + security → handoff |
| Small change | Few-line design in chat → ⏸ quick yes → implement (test-first if the behavior changes) → verify → simplicity → handoff |

The flow waits for the user at the ⏸ stops and nowhere else, apart from the UI
prototype offer.

## Paths

At each step, read the stage file named and follow it.

### Feature

1. Read [stages/design.md](stages/design.md) now, and
   [stages/conditional.md](stages/conditional.md) for the stages whose trigger
   fires. ⏸ Stop at design agreement.
2. Read [stages/tests.md](stages/tests.md) now. ⏸ Stop for verification of the
   key functional requirements, then write an acceptance test per requirement
   and see them fail.
3. Read [stages/implement.md](stages/implement.md) now. Then start the review
   below with class=feature and, while the panel runs, read
   [stages/verify.md](stages/verify.md) now and verify.
4. Run the fix loop below, then read [stages/handoff.md](stages/handoff.md)
   now.

### Bug fix

1. Read [stages/bugfix.md](stages/bugfix.md) now: reproduce with a failing test,
   find the root cause, and ⏸ stop to confirm the cause and the fix.
2. Read [stages/implement.md](stages/implement.md) now. Then start the review
   below with class=bugfix and, while the panel runs, read
   [stages/verify.md](stages/verify.md) now and verify.
3. Run the fix loop below, then read [stages/handoff.md](stages/handoff.md)
   now.

### Small change

1. Check what consumes the code the task would change: tests, callers, public
   API. If the change alters a public contract, step up (Rule 3).
2. Present the design in chat in a few lines — the file and symbols and what
   changes, e.g. "notes/service.py: PAGE_SIZE 20 → 50" — and ⏸ stop for a quick
   yes. Nothing is edited and no commands run before it.
3. After the yes: create the worktree, implement the smallest change that fits;
   if the behavior changes, write the failing test first.
4. Verify with the repo's test, lint, and typecheck commands against a run from
   before the change.
5. Run the review below with class=small, then read
   [stages/handoff.md](stages/handoff.md) now.

## Rules

1. **Announce, don't ask.** State the class, any conditional stages, and the
   worktree in one line each, then continue unless the user objects. The
   optional UI prototype is the exception: it is offered only when the layout is
   an open question, and runs only on the user's yes.
2. **The requirements are the contract; acceptance tests enforce it.** Every
   verified requirement gets an acceptance test that fails before the change,
   and implementation never changes their assertions — if one looks wrong, stop
   and tell the user. Everything else is built test-driven: further tests need
   not map to a requirement, and are yours to add, reshape, or drop, but never
   to get a failure out of the way.
3. **Upgrades go one way.** A small change or bug fix that turns out to alter a
   public contract — an API, schema, event, or interface others consume — steps
   up to the feature path and says why. Nothing steps down mid-task.
4. **Evidence at every claim.** Every "passes" comes with the command and its
   result.
5. **Bounded loops.** When implementation stops converging on a test, stop and
   report what you tried and what you now suspect. At most 2 review-fix rounds.
6. **Ask when you can't know.** If a decision needs knowledge the repo and your
   tools can't supply, ask before deciding: the decision and what's missing, a
   recommended default, two or three alternatives with trade-offs, and an
   invitation to give their own. If a wrong guess would redo work or change an
   interface, it's an ask. What the code can answer is never an ask.
7. **Worktree only.** Every write happens in the worktree, under the git rules
   in workspace.md.
8. **Choices go through AskUserQuestion.** Whenever the user picks between
   options — an open decision, the prototype offer, a mockup, the answer at a
   stop — ask with the AskUserQuestion tool: the recommended option first,
   labelled "(Recommended)", 2–4 options each with its trade-off, up to 4
   questions per call. Don't add an "other" option; the tool provides one. The
   user may see only the dialog, so each question names what it's about. The
   full content (the design, the root cause, the requirements) goes in your
   message first. Where the tool isn't available, ask the same in plain text.

## Progress

A feature run keeps the Progress line of design.md current — agreed,
requirements verified, tests red, implemented, verified, reviewed — so `resume`
can pick it up after an interruption. Bug fixes and small changes have no
design.md and restart instead.

## Review

When the path reaches review, read [../review/SKILL.md](../review/SKILL.md) now
and run it in build mode with class=<feature|bugfix|small> and the design.md
path if one exists. It returns findings under "## Judgment calls" and "## Clear".

For a feature or bug fix, start the panel as soon as implementation is done
and verify while it runs: the panel reviews the diff as implemented, and verify
needs nothing from it. Anything verify changes joins the fix loop's first round
as part of the fix diff.

Fix loop: fix the clear findings, then re-run tests and verification. Re-run a
persona on the fix diff only when a fix addressed one of its high-severity or
one-way-door findings, or went beyond the lines the finding cited; otherwise the
passing run is the evidence. At most 2 rounds; anything left becomes a judgment
call. Judgment calls are never auto-fixed — they go to the handoff.
