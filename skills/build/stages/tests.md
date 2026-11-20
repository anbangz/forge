# Tests

Turn the agreed design into an approved list of test cases, then the approved
cases into failing tests. The cases are presented and approved before any test
code is written.

## Choose the level

Test at the outermost boundary that runs locally in seconds to minutes: a
service or API test over fakes, or a component test. Go no further out than
needed to reach the behavior. Announce the boundary in one line, for example
"Testing at the API level, with the repo faked in memory."

If no fast local test can reach the behavior, say so at the test-case stop:
propose a fast proxy test plus a manual or end-to-end check, and record the
gap in design.md.

## Present the cases

Take the drafted Test cases section of design.md and present each case as
given / when / then. Each approved case becomes one test with an obvious name
mapping, so name the cases the way tests are named. Cover what the design's
interfaces promise, including the error paths.

⏸ Stop for approval of the cases. The user may add cases, drop cases, or
change them; a change counts only when the user states it. Nothing is written
to disk before this stop: no test file, no stub, no edit.

## After approval

The approved cases are the contract. Work from that list and no other; do not
add, drop, or reword a case on your own. If a case conflicts with the agreed
design or with another case, stop and raise the conflict with the user before
writing anything. If the user changed the cases, update the Test cases section
of design.md to match the approved list.

1. Baseline: before changing anything, run the affected module's existing tests
   and record pre-existing failures. For a UI task, capture before-screenshots
   of the affected screens first. If the command is denied by permissions,
   retry it as one simple command before concluding the step is blocked.
2. Copy the framework, layout, fixtures, and naming of the nearest existing
   tests. No new test libraries without asking.
3. Write one test per approved case, and add interface stubs so the tests
   compile: the design's signatures, with bodies that return None or an empty
   value.
4. Run the new tests. Each must fail on its own assertion — the stub returned
   nothing and the assert caught it. A failure on an import, a syntax error, or
   a missing name is not a failing test; fix the stub and re-run.

Show the run output and report the count: cases approved, tests failing on
their assertions. Then read [implement.md](implement.md) now.
