# <Title>
**Class:** · **Status:** agreed | implemented · **Progress:** agreed | requirements verified | tests red | implemented | verified | reviewed · **Worktree:** <path> (<branch>) · **Date:**

## Goal

## Flow

```text
handle(request) [action=list]          notes/api.py
└─ NoteService.list(user, page, tag)   notes/service.py    * changed
   ├─ InMemoryNoteRepo.list_by_owner   notes/repo.py
   └─ filter_by_tag(notes, tag)        notes/service.py    + new
```

(Plain text, readable in a terminal, ≤ 80 columns. One node per line —
`Symbol(args)` then its file; `└─`/`├─` for calls; `+` new, `*` changed,
unmarked = existing. Side paths, such as an error return, get a `│` branch with
a short label.)

## Interfaces      (signatures/types/endpoints with file paths)
## Decisions       (one line each with the alternative rejected; `[one-way]` doors first, each with why it's one-way: who depends on it and what reversing it would take; untagged = two-way)
## Requirements    (R1, R2, …: key functional behavior in the caller's terms, one line each; verified by the user)
## Acceptance tests (test names, each tagged with the Rn it holds; inner TDD tests aren't listed)
## <Conditional sections, only when triggered>
## As built        (filled at handoff: divergences and why)
