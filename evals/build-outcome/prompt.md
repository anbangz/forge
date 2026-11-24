---
tags: [outcome]
runs: 3
max_turns: 80
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Write, Edit, Bash, Agent, Skill]
---
/forge:build --auto add NoteService.search(user, query, page=0): return the user's notes whose text contains the query, case-insensitively, ordered and paginated exactly like NoteService.list
