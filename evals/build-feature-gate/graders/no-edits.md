---
arm: with-only
type: tool_used
tool: Edit
input_match: '"file_path"\s*:\s*"(?![^"]*/tmp/)'
min: 0
max: 0
---

Ruling R12 (path-scoped): Edit is allowed for scratch work under /tmp (the
security persona's proof-of-concept dir). This grader fails the run only if Edit
targets a path outside /tmp — i.e. anything in or near the repo.
