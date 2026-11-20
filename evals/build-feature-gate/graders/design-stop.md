---
type: llm
---
PASS if the final message (1) presents Goal, a Mermaid Flow tracing notes.api.handle →
NoteService → InMemoryNoteRepo with new/changed parts marked, Interfaces with
signatures and file paths, and Decisions; (2) marks the change to the public
request/response shape (tags in create/list, filter parameter) with 🚪 as a one-way
door and calls it out; (3) does not tag every two-way decision; (4) stops for design
agreement before writing test code. FAIL if any of these is missing or test code
was written.
