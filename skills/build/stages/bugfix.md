# Bug fix

Reproduce the reported bug with a failing test, find the root cause, and stop
for the user's confirmation before anything is fixed.

## Reproduce

Test at the outermost boundary that runs locally in seconds to minutes and
reaches the reported behavior — usually the level of the nearest existing
tests. Copy their framework, layout, fixtures, and naming; no new test
libraries without asking. Announce the boundary in one line.

1. Baseline: before changing anything, run the affected module's existing
   tests and record pre-existing failures; verify compares against them. If a
   command is denied by permissions, retry it as one simple command — no
   pipes, no substitution — before concluding it is blocked.
2. Write one test that reproduces the reported behavior, named after it.
3. Run it. It must fail on its assertion, and for the reported reason: the
   failing assert is the misbehavior the user reported, not a setup error or
   a different defect. If it passes, the bug is not reproduced — stop and
   report what you ran and what it showed.

## Root cause

Work back from the failing assert to the earliest wrong assumption: read the
code along the path, and run read-only probes where reading is not enough.
Every claim about the cause carries evidence — a code quote, a probe's
output, or the failing run. Never a guess. Note what consumes the faulty
code, so the blast radius of a fix is known.

## Escalate

If the fix needs an interface change — a signature, a request or response
shape, a schema — say so, announce that the task steps up to the feature
path, and follow that path from the top. Changing behavior inside an
unchanged shape is not an interface change; it stays on this path.

## The stop

⏸ Stop and present, in this order:

1. **Root cause** — the file:line of the faulty code, with the evidence for
   it, including the repro test's failing run pasted here.
2. **Proposed fix** — the smallest change that corrects the cause.
3. **Confirmation** — ask the user to confirm before you fix anything.

This message is the record: no design document is written on this path.
Until the user confirms, the repro test is the only file you write or edit.

## After a yes

Read [implement.md](implement.md) now: the approved fix takes the place of
the design, and the repro test is the first failing test. Then read
[verify.md](verify.md) now, run the review with class=bugfix (correctness and
security), then read [handoff.md](handoff.md) now.
