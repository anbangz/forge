# Implement

Make the approved tests pass with the smallest change that fits the agreed
design.

## The contract

**Never change an approved test's assertions. If one looks wrong, stop and
explain.** That includes cases the user added. If a test conflicts with the
design or another case, don't edit the test and don't bend the design: raise the
conflict with the user and wait.

## Inner loop

- Run only the new tests, by name; the broader suite and lint come in verify.
- If you stop making progress on a test, stop and report what you tried and what
  you now suspect.
- Keep the change the smallest that fits the design, in the style of the code
  around it.

## Drift

- Small drift — a helper name, a log line, an internal detail the design didn't
  name: note it for As built and continue.
- Drift in an interface or the flow — a signature the design named, a request or
  response shape, an error path: stop and bring it back to the user.

## Done

When every new test passes, show the run and set Progress to implemented. Then
read [verify.md](verify.md) now.
