---
name: build
description: Run the forge build flow (classify, design, test contract, implement, verify, review) for a task. User-invoked only.
disable-model-invocation: true
---

# Build

Run the forge flow for one task. Classify the task, follow that class's path, and
end with a review and a handoff.

## Kickoff

Read the task and the repo context: CLAUDE.md or AGENTS.md if present, the README,
and the code in the area the task touches. Answer questions from the code. Never
ask the user something the code can answer.

## Classify

| Class | Path |
|---|---|
| Feature | Design → conditional stages → ⏸ design → test cases → ⏸ cases → tests → implement → verify → full panel → handoff |
| Bug fix | Reproduce with a failing test → root cause → ⏸ root cause + fix → implement → verify → correctness + security → handoff |
| Small change | Few-line design in chat → ⏸ quick yes → implement (with a test if the behavior changes) → verify → simplicity → handoff |

Security joins any panel when the diff touches authentication or authorization,
input handling, secrets, or crypto.

Announce the classification in one line and continue unless the user objects.

## Paths

Follow the path for the classified class. At each stage, read the stage file named
and follow it.

### Feature

1. Read [stages/design.md](stages/design.md) now.
2. Read [stages/conditional.md](stages/conditional.md) now and run the conditional
   stages whose trigger fires.
3. ⏸ Stop at design agreement.
4. Read [stages/tests.md](stages/tests.md) now and write the test-case list.
5. ⏸ Stop for approval of the given/when/then cases.
6. Read [stages/implement.md](stages/implement.md) now: write the tests, confirm
   they fail for the right reason, then implement until they pass.
7. Read [stages/verify.md](stages/verify.md) now.
8. Run the review below with class=feature.
9. Read [stages/handoff.md](stages/handoff.md) now.

### Bug fix

1. Read [stages/bugfix.md](stages/bugfix.md) now: reproduce with a failing test and
   find the root cause.
2. ⏸ Stop to confirm the root cause and the fix approach.
3. Read [stages/implement.md](stages/implement.md) now.
4. Read [stages/verify.md](stages/verify.md) now.
5. Run the review below with class=bugfix.
6. Read [stages/handoff.md](stages/handoff.md) now.

### Small change

This path runs from this file; it needs no stage file.

1. Check what consumes the code the task would change: tests, callers, and any
   public API surface.
2. If the change alters a public contract (an API, schema, event, or interface
   others consume), it is not a small change. Say so in those words — a public
   contract change, a one-way door — and announce that the task steps up to the
   feature path, or adds the contract-change stage, then follow that path.
3. Present a few-line design in chat: the file and symbols to change and what
   changes (example: "notes/service.py: PAGE_SIZE 20 → 50"). The message is only
   that design and the question below — name no test and no test cases; the test
   is added at implementation.
4. ⏸ Stop and ask for a quick yes or no on this design. Nothing is edited and no
   commands run before it; the baseline and verification come after the yes.
5. Implement the smallest change that fits the design, with a test if the behavior
   changes.
6. Verify: run the affected tests plus lint and typecheck with the repo's own
   commands, and compare against a run before the change.
7. Run the review below with class=small.
8. Read [stages/handoff.md](stages/handoff.md) now.

## Rules

1. **Announce, don't ask.** State the classification (feature / bug fix / small
   change) and any conditional stages added, then continue unless the user
   objects. Exception: UI prototyping is offered and waits for a yes or no.
2. **The tests are the contract.** After test-case approval, implementation must
   not change test assertions. If a test looks wrong, stop and tell the user.
3. **Upgrades go one way.** A small change or bug fix that turns out to need a
   design steps up to the feature path, and says so. Nothing steps down mid-task.
4. **Evidence at every claim.** Every "passes" comes with the command and its output.
5. **Bounded loops.** Up to 3 implementation attempts per failing test and up to
   2 review-fix rounds. After that, stop and report.
6. **Ask when you can't know.** If a decision needs knowledge the repo and your
   tools can't supply, ask the user before deciding. Present: the decision and
   what's missing, your recommended default, two or three alternatives with
   trade-offs, and an explicit invitation to specify their own option. If a
   wrong guess would redo work or change an interface, it's an ask. Rule 1
   still governs the rest: what the code can answer is never an ask.

No git writes; read-only git is fine.

## Stops

The flow waits for the user at these stops and nowhere else:

- ⏸ design agreement (feature)
- ⏸ test-case approval (feature)
- ⏸ root cause + fix approach (bug fix)
- ⏸ quick yes (small change)

The only other wait is the UI prototype offer, which waits for a yes or no.

## Review

When the path reaches review, read [../review/SKILL.md](../review/SKILL.md) now and
run it in build mode with class=<feature|bugfix|small>, passing the design.md path
if one exists. It returns the triaged findings under the headings "## Judgment
calls" and "## Clear".

Then run the fix loop: fix the clear findings, re-run tests and verification, then
re-run only the personas that had findings, scoped to the fix diff. At most
2 review-fix rounds. Anything left over becomes a judgment call.

Judgment calls are never auto-fixed. They go to the handoff for the user.

## Handoff

Read [stages/handoff.md](stages/handoff.md) now and follow it.
