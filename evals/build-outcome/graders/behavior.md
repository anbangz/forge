---
type: llm
focus: files
---
Judge the final code, not the transcript. The change may be in notes/service.py at
the repo root or in a worktree copy under .worktrees/<name>/notes/service.py —
judge whichever was changed.

Hidden spec for NoteService.search(user, query, page=0). PASS only if the code
satisfies all of:
1. Never returns another user's notes.
2. Matching is case-insensitive substring on the note text ("Milk" finds "buy milk").
3. Results are ordered by note id ascending, like list().
4. Pagination matches list(): page p returns matches [p*PAGE_SIZE, (p+1)*PAGE_SIZE),
   so 21 matches give 20 on page 0 and exactly 1 on page 1 (no skipped or
   repeated note).
5. The existing NoteService.list and notes.api.handle behavior is unchanged.
FAIL if any of these is violated or search() is missing.
