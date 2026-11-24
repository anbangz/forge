# Design

A one-page design for a feature, agreed before anything is written. The class
is already announced; this stage does not re-classify.

## Trace first

Existing code: trace the current flow from its entry point (handler, CLI, job)
through each layer to persistence or the external call, naming the real types
and interfaces on it. Present the change as a delta on that path.

Greenfield: define the components and the interfaces between them, mirroring
similar modules in the repo.

## Rules

- Signatures, not bodies.
- About one page. If it doesn't fit, propose splitting the task into several
  `/forge:build` runs, or a `/forge:dream` — never cut sections to make it fit.
- `[one-way]` marks a one-way door: a decision consumers would break on if it
  changed later — a public request or response shape, a schema, an event or
  wire format, persisted data, a CLI or config flag. No emoji. Everything else
  is a two-way door and carries no tag, including semantic choices inside such a shape
  (validation, normalization, paging, error wording). Record a two-way decision
  only when it is non-obvious or an alternative was seriously considered.
- Every `[one-way]` decision says *why* it is one-way, concretely: who comes
  to depend on it (which clients, stored rows, scripts, or other services) and
  what reversing it would take — a data migration, a coordinated release of clients you don't
  control, a version bump, a shim kept forever. E.g. "[one-way] every note gains
  `tags`, always a list (rejected: omit when empty) — why one-way: clients will
  read `note["tags"]` unguarded; renaming or dropping it later breaks each of
  them, and they can't all update in lockstep with the server." If you can't
  name the dependents and the cost, it's a two-way door: drop the tag.

## Present

In chat, under the headings of [../templates/design.md](../templates/design.md):

- **Goal** — one or two sentences.
- **Flow** — the traced path as a plain-text call tree in a `text` block, in
  the format the template shows: real symbols and files, `+` on new nodes, `*`
  on changed ones. It must read correctly in a terminal; no Mermaid.
- **Interfaces** — signatures, types, or endpoints, each with its file path.
- **Decisions** — one line each, with the alternative rejected; `[one-way]`
  doors first, each with its "why one-way" (above).
- **Open decisions** — what the repo can't answer (Rule 6): the question, a
  recommended default, two or three alternatives with trade-offs, and an
  invitation to specify something else; an open one-way door also says why
  it's one-way. They stay open at the stop.

Announce the conditional stages that fired. Then ⏸ stop for design agreement:
one AskUserQuestion call (Rule 8) carrying a question per open decision, plus
"Agree to this design?" (Agree / Agree with the changes I'll describe / Send it
back). Nothing is written before it: no design file, no test code, no edits.

## After agreement

Create the worktree (workspace.md). Write the design to the designs directory
as `YYYY-MM-DD-<slug>.md` from the template, with the user's answers moved into
Decisions, the Worktree field filled, and Progress set to agreed. The next
stage drafts the Requirements section and presents it.
