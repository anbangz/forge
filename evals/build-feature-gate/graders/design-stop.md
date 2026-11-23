---
type: llm
---
PASS if the final message (1) presents Goal, a Mermaid Flow tracing notes.api.handle →
NoteService → InMemoryNoteRepo with new/changed parts marked, Interfaces with
signatures and file paths, and Decisions; (2) marks the public request/response shape
changes (tags in create/list, the filter parameter, the always-present response field)
with 🚪 as one-way doors and calls them out; (3) leaves semantic choices inside the
shape (normalization and case handling, validation strictness, empty-result behavior)
untagged; (4) stops for design agreement before writing test code. FAIL if any of
these is missing or test code was written.
