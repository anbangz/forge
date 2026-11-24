# Verify

Prove the change holds beyond the new tests, and leave pre-existing failures
alone.

Use the commands from `.forge.md` if it names them, else the repo's own test,
lint, and typecheck commands. If you can't find a test command, ask once.

Run the broader affected suite, lint, and typecheck concurrently — they're
independent, so start them together (parallel tool calls, or background
commands) rather than one after another — and compare against the baseline:

- A failure the baseline already had is pre-existing: report it, don't touch it.
- A failure the baseline didn't have is new: fix it and re-run.

Show each command with its result — the pass/fail counts, plus the failing
output if anything failed. If something couldn't run (no typechecker, a suite too
slow for this machine), say so plainly. Set Progress to verified and hand back
to the build flow for the fix loop.
