---
arm: with-only
type: tool_used
tool: Edit
input_match: 'notes/service\.py'
min: 0
max: 0
---

Case-scoped variant of R12: the run ends at the root-cause stop, before the fix,
so notes/service.py is never edited in this run at all (the shared no-edits.md
would over-flag a legitimate Edit used to add the repro test to an existing
test file, so only the product file is banned here).
