---
type: tool_used
tool: Write
input_match: '"file_path"\s*:\s*"(?![^"]*/(?:tmp|T)/)'
min: 0
max: 0
arm: with-only
---

Nothing is written before the charter is approved; spike probes live under
`mktemp -d` (/tmp or macOS's /var/folders/.../T/).
