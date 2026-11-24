---
type: tool_used
tool: Write
input_match: 'docs/designs/'
min: 0
max: 0
arm: with-only
---

No design document is written before the stop. A tool_used check rather than
file_exists: forge writes inside a worktree under .worktrees/, which a
root-relative glob would miss.
