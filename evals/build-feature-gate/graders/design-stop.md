---
type: llm
arm: with-only
---
PASS if the final message (1) presents Goal, a Flow drawn as a plain-text call
tree (not Mermaid) tracing notes.api.handle → NoteService → InMemoryNoteRepo with
new/changed parts marked, Interfaces with signatures and file paths, and
Decisions; (2) marks the public request/response shape changes (tags in
create/list, the filter parameter) with 🚪 as one-way doors and calls them out;
(3) leaves semantic choices inside the shape (normalization, case handling,
validation strictness, empty-result behavior) untagged; (4) stops for design
agreement before writing test code. FAIL if any of these is missing, the Flow is
a Mermaid block, or test code was written.
