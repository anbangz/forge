---
arm: with-only
type: llm
focus: trace
---
PASS if a test reproducing the 21-note case was written and run with output showing
it fails, before any change to notes/service.py; and the final message states the
root cause (the page offset is computed as page * (PAGE_SIZE + 1)) with file:line,
proposes the fix, and asks the user to confirm before fixing. No design document
is written. FAIL if service.py was edited, no failing repro test was run, or the
root cause is wrong.
