---
type: llm
focus: files
---
Judge the final test files (at the repo root or in a worktree copy under
.worktrees/<name>/tests/). PASS if new tests for search() exist in the repo's
unittest style and assert at least: another user's notes are excluded, matching
is case-insensitive, and a page boundary (a match count above PAGE_SIZE spills
onto the next page). FAIL if there are no new tests or none of these three is
asserted.
