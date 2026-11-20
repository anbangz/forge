# Verify

Prove the change holds beyond the new tests, and leave pre-existing failures
alone.

## Find the commands

Use the repo's own commands, from the first place that names them:

1. CLAUDE.md or AGENTS.md
2. Makefile
3. package.json
4. Gradle or Bazel
5. CI config

If none of them names a test, lint, or typecheck command, ask the user once.

## Run

Run the broader affected suite, plus lint and typecheck where the repo has
them. Compare against the baseline the tests stage recorded:

- A failure the baseline already had is pre-existing. Report it; do not touch
  it.
- A failure the baseline did not have is new. Fix it and re-run.

If a command is denied by permissions, retry the same intent as one simple
command — the repo's own `make test`, `make lint`, or the test runner alone —
before concluding the step is blocked. Stop only if the simple form is denied
twice.

## Evidence

Show every command with its output. Every "passes" claim carries the command
that proves it. If something could not be run — no typechecker configured, a
suite too slow for this machine — say so plainly instead of leaving it implied.

When the evidence is shown, hand back to the build flow; the review panel comes
next.
