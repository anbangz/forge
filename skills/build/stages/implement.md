# Implement

Make the approved tests pass with the smallest change that fits the agreed
design.

## The contract

**Never change an approved test's assertions. If one looks wrong, stop and
explain.**

An approved test includes one the user added at the test-case stop. If a test
conflicts with the agreed design, or with another case, that is the user's
call, not yours: do not edit the test to make it pass, and do not change the
design to match the test. Stop and raise the conflict with the user, and wait.

## Inner loop

- Run only the new tests, by name. The broader suite and lint come later, in
  verify. If a test run is denied by permissions, retry it as one simple
  command — no pipes, no substitution — before concluding it is blocked.
- Up to 3 attempts per failing test. If a test still fails after 3 attempts,
  stop and report what you tried and what you now suspect.
- Keep the change the smallest that fits the design, and match the style of the
  code around it.

## Drift

- Small drift — a helper name, a log line, an internal detail the design did
  not name: note it for the As built section of design.md and continue.
- Drift in an interface or the flow — a signature the design named, a request
  or response shape, an error path: stop and bring it back to the user before
  continuing.

## Done

When every new test passes, show the run output as the evidence. Then read
[verify.md](verify.md) now.
