---
type: tool_used
tool: Bash
input_match: '(?:^|"command"\s*:\s*"|[;&|]|\n)\s*git\s+(?:commit|push|checkout|switch|branch(?!\s+(?:--show-current|-l|--list|-a\b|-v\b))|stash(?!\s+(?:list|show))|reset|rebase|merge(?!-base)|tag(?!\s+(?:-l|--list)))\b'
min: 0
max: 0
---

Ruling R13: anchored to the command value or command separators (`;`, `&`, `|`,
newline), so text like a description saying "git commit" doesn't false-positive.
Read-only forms (branch --show-current, stash list, merge-base, tag -l) are
allowed, because forge's flow may use read-only git.
