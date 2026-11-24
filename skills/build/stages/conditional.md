# Conditional stages

Run only the stages whose trigger fires, and announce them so the user can skip
any. Each one's output gets its own section in design.md. A stage firing never
changes the task's class.

## Spike

**Trigger:** the design depends on an unknown — library or API behavior,
performance.

Write a throwaway probe in a `mktemp -d` directory, run it, record the answer,
delete the directory. **Output:** a Spike section with the question, the answer,
and the evidence.

## UI prototype

**Trigger:** the task involves UI or UX and the layout is a real open question
— not a copy change or a fix inside an existing screen.

Optional, and only with the user's signoff. Read the "Optional, with signoff"
section of [../../dream/companion/README.md](../../dream/companion/README.md)
now and make the offer exactly as it says. Never start it unasked; under
`--auto` don't offer or run it — mention in one line that mockups are available
on request.

On yes, follow the rest of that README: 2–3 options when the layout is open, one
when it is settled. Ask which to keep, screenshot the chosen one into the
worktree's designs directory, and stop the companion. **Output:** a UI prototype
section linking the screenshot. On no, continue in text and don't offer again.

## Contract change

**Trigger:** the task alters a contract others consume — a public request or
response shape, a schema, an event, or an interface others call. Changing
behavior inside an unchanged shape (a default, a limit, a message) does not
fire it.

List the consumers (callers, clients, tests, external users), analyze
compatibility with each, and choose a versioning or migration approach.
**Output:** a Contract change section with all three.

## Checklist sections

No separate stage; add the section when it applies:

- **Data migration** — persisted data changes shape: the migration, its
  rollback, and a requirement (with its test) that old-shape data still works.
- **Ops readiness** — new endpoints or background jobs: logging, metrics,
  feature flags, and failure modes.
