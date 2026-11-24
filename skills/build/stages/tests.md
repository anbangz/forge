# Tests

Turn the agreed design into key functional requirements the user verifies, then
into failing acceptance tests that hold them. The user checks *what* the feature
must do; how it's tested is yours. Implementation then proceeds test-driven
(implement.md), adding whatever further tests the code needs.

## Draft the requirements

Draft design.md's Requirements section: the key functional requirements, numbered
`R1`, `R2`, … — one line each, in the terms of the user or caller, observable
from outside the code. E.g. "R2: filtering by a tag no note has returns an empty
page, not an error."

- Cover what the design's interfaces promise, including the error paths and
  limits a caller would notice.
- Behavior, not mechanics: no test names, fixtures, or assertions.
- Key ones only — usually three to eight. A detail no caller would notice is not
  a requirement; it can still get a test.

## Choose the level

Acceptance tests sit at the outermost boundary that runs locally in seconds to
minutes — a service or API test over fakes, or a component test — and no further
out than the behavior needs. Announce it in one line, e.g. "Acceptance tests at
the API level, with the repo faked in memory." If no fast local test can reach a
requirement, mark it in the list: propose a fast proxy test plus a manual or
end-to-end check, and record the gap in design.md.

## Present

Present the Requirements list and the test level. ⏸ Stop for verification
(Rule 8): "Are these the key requirements?" — Verified (Recommended) / Verified
with changes I'll describe / Send it back. The user may add, drop, or change
requirements; a change counts only when the user states it. Nothing is written
before this stop.

## After verification

The verified list is the contract: don't add, drop, or reword a requirement on
your own. If one conflicts with the design or another requirement, raise it with
the user before writing anything. Update design.md's Requirements to the verified
list and set Progress to requirements verified.

Write the acceptance tests — no stop for them:

1. Baseline: run the affected module's existing tests and record pre-existing
   failures (for a UI task, also before-screenshots of the affected screens).
2. Copy the framework, layout, fixtures, and naming of the nearest existing
   tests. No new test libraries without asking.
3. Write at least one acceptance test per requirement, at the chosen level,
   named for the behavior and tagged with the requirement it holds, e.g.
   `test_unknown_tag_returns_empty_page  # R2`. List them in design.md's
   Acceptance tests section. Add interface stubs so they compile: the design's
   signatures with bodies that return nothing.
4. Run them. Each must fail on its own assertion. An import error, syntax error,
   or missing name is not a failing test — fix the stub and re-run.

Keep this set small: one or two per requirement. Edge cases, helpers, and
internal units get their tests during implementation, where the code that needs
them is written.

Report each requirement → its acceptance tests, failing on their assertions,
with the run, and set Progress to tests red. Then read
[implement.md](implement.md) now.
