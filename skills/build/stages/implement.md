# Implement

Make the contract tests pass test-driven, with the smallest code that fits the
agreed design. The contract tests are the feature's acceptance tests, or the
bug fix's repro test.

## The contract

**Never change a contract test's assertions. If one looks wrong, stop and
explain.** If a contract test or requirement conflicts with the design or
another requirement, don't edit the test and don't bend the design: raise the
conflict with the user and wait.

## Test-driven loop

Work one contract test at a time, the one that unblocks the most first. Drive
the code that makes it pass with red → green cycles:

1. **Red.** Write the failing test or tests for the next behavior you're about
   to add — a unit, an edge case, a boundary, an error path, a helper's
   contract. They need not map to a requirement. One cycle covers one behavior,
   not one assertion: closely related cases go in together. Run them and see
   them fail on their assertions.
2. **Green.** Write the least code that makes them pass. Run them.

When the contract test passes, **refactor** once with everything green — the
code and the tests — and re-run. Refactor sooner only when the code is getting
in the way of the next cycle. Then move to the next contract test.

These inner tests are yours: add, reshape, merge, or delete them as the code
takes shape, and keep the ones that guard real behavior. Never weaken or delete
one just to get past a failure the code should fix — change it only when the
test itself was wrong, and say so in the report.

- Run the tests you're working on by name; the broader suite and lint come in
  verify.
- If you stop making progress on a test, stop and report what you tried and
  what you now suspect (Rule 5).
- Keep the code in the style of the code around it.

## Drift

- Small drift — a helper name, a log line, an internal detail the design didn't
  name: note it for As built and continue.
- Drift in an interface or the flow — a signature the design named, a request or
  response shape, an error path: stop and bring it back to the user.
- Behavior a caller would notice that no requirement covers and the design
  didn't settle is a decision, not a test detail: ask (Rule 6).

## Done

When every contract test passes, show the run — the contract tests plus the
inner tests you kept, with their counts — and set Progress to implemented.
Then hand back to the build flow: it starts the review panel and verifies while
the panel runs.
