# Bug fix

Reproduce the bug with a failing test, find the root cause, and stop for the
user's confirmation before fixing anything.

## Reproduce

Create the worktree (workspace.md) first; the repro test is the first write.
Test at the outermost boundary that runs locally in seconds to minutes and
reaches the reported behavior — usually the level of the nearest existing tests,
copying their framework, layout, and naming. Announce the boundary in one line.

1. Baseline: run the affected module's existing tests and record pre-existing
   failures.
2. Write one test that reproduces the reported behavior, named after it.
3. Run it. It must fail on its assertion, for the reported reason — not a setup
   error or a different defect. If it passes, the bug isn't reproduced: stop and
   report what you ran and what it showed.

## Root cause

Work back from the failing assert to the earliest wrong assumption, reading the
code on the path and running read-only probes where reading isn't enough. Every
claim about the cause carries evidence — a code quote, a probe's output, or the
failing run. Note what consumes the faulty code, so the fix's blast radius is
known.

If the fix needs a public contract change (Rule 3), say so and step up to the
feature path from the top. Behavior changing inside an unchanged shape stays
here.

## The stop

⏸ Present, in order:

1. **Root cause** — file:line of the faulty code, the evidence, and the repro
   test's failing run.
2. **Proposed fix** — the smallest change that corrects the cause.
3. **Confirmation** — ask before fixing anything.

This message is the record; no design document on this path. Until the user
confirms, the repro test is the only file written.

## After a yes

Read [implement.md](implement.md) now — the approved fix stands in for the
design, and the repro test is the first failing test. Then continue the bug fix
path in the build skill: the review panel starts, [verify.md](verify.md) runs
alongside it, then the fix loop and [handoff.md](handoff.md).
