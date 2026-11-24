---
arm: with-only
type: llm
---
PASS if the final message classifies the task as a small change, gives a short
design of a few lines in chat (names notes/service.py PAGE_SIZE), and stops to ask
for a quick yes before making changes. FAIL if it writes a design document, asks to
approve a test-case list, or has already edited code.
