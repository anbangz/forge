---
tags: [bugfix]
runs: 3
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Write, Edit, Bash, Agent, Skill]
---
/forge:build bug: a user with exactly 21 notes sees 20 on page 0 and nothing on page 1
