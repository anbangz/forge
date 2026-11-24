# Tests

Turn the agreed design into an approved list of test cases, then into failing
tests. The cases are approved before any test code is written.

## Choose the level

Test at the outermost boundary that runs locally in seconds to minutes — a
service or API test over fakes, or a component test — and no further out than
the behavior needs. Announce it in one line, e.g. "Testing at the API level, with
the repo faked in memory." If no fast local test can reach the behavior, say so
at the stop: propose a fast proxy test plus a manual or end-to-end check, and
record the gap in design.md.

## Present the cases

Present the drafted Test cases section as given / when / then, named the way the
tests will be named. Cover what the design's interfaces promise, including the
error paths.

⏸ Stop for approval. The user may add, drop, or change cases; a change counts
only when the user states it. Nothing is written before this stop.

## After approval

The approved list is the contract: don't add, drop, or reword a case on your
own. If a case conflicts with the design or another case, raise it with the user
before writing anything. Update design.md's Test cases to the approved list and
set Progress to cases approved.

1. Baseline: run the affected module's existing tests and record pre-existing
   failures (for a UI task, also before-screenshots of the affected screens).
2. Copy the framework, layout, fixtures, and naming of the nearest existing
   tests. No new test libraries without asking.
3. Write one test per case, plus interface stubs so the tests compile: the
   design's signatures with bodies that return nothing.
4. Run them. Each must fail on its own assertion. An import error, syntax error,
   or missing name is not a failing test — fix the stub and re-run.

Report cases approved vs. tests failing on their assertions, with the run, and
set Progress to tests red. Then read [implement.md](implement.md) now.
