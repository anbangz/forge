# Design

Produce a one-page design for a feature-class task and get it agreed before
anything is written. Only the feature path runs this stage; a small change or
a bug fix never does. The class is already announced; this stage does not
re-classify or re-announce it.

## Trace first

Existing code: trace the current flow from its entry point (handler, CLI, job)
through each layer to persistence or the external call. Use Read, Grep, and Glob
to follow the path, and record the real types and interfaces on it by name.
Present the change as a delta on that path.

Greenfield: define the components and the interfaces between them, and mirror
patterns from similar modules in the repo.

Answer questions from the code. Ask the user only about intent and trade-offs,
one question at a time.

## Rules

- Signatures, not bodies: the design shows signatures, types, and endpoints,
  never function bodies.
- Size cap: about one page. If the design does not fit in that, propose
  splitting the task into several /build runs; do not shrink or omit sections
  to make it fit.
- Decisions: two-way doors are the default and carry no tag. A decision is a
  one-way door only when consumers would break if it changed later: the shape
  of a public API's requests or responses, a schema, an event or wire format,
  persisted data, or a CLI or config flag. Semantic choices inside such a
  shape — validation strictness, normalization, filter or paging behavior,
  error wording — are two-way doors. Never mark private helpers, module
  structure, or internal parameter names with 🚪. A one-page design usually has
  at most one or two 🚪 marks; more than that means the tagging needs a second
  look. One-way doors are listed first, and each one is called out explicitly
  at the stop. Record a two-way decision only when it is non-obvious or an
  alternative was seriously considered.

## Present

Using the headings of [../templates/design.md](../templates/design.md), present
in chat:

- **Goal** — one or two sentences.
- **Flow** — a Mermaid diagram of the traced path, naming the real symbols and
  files it runs through; mark the new or changed nodes.
- **Interfaces** — signatures, types, or endpoints, each with its file path.
- **Decisions** — one line each, with the alternative rejected; 🚪 doors first,
  and call each one-way door out explicitly.
- **Open decisions** — decisions the repo and tools can't answer (Rule 6) are
  presented here, not in Decisions: the question, your recommended default,
  two or three alternatives with trade-offs, and an invitation to specify
  something else. They stay open at the stop; the user's answers move them
  into Decisions after agreement.

Announce any conditional stages that fired (Rule 1); their outputs get their own
sections in the file. The prototype offer, if it fired, waits for a yes or no.

Then ⏸ stop for design agreement, with the open decisions awaiting the user's
answers. Nothing is written to disk before that stop: no design file, no test
code, no edits.

## After agreement

Write the file to `docs/designs/YYYY-MM-DD-<slug>.md`, or the repo's existing
design-doc convention, from [../templates/design.md](../templates/design.md).
Never commit it (forge makes no git writes). Fill in Goal, Flow, Interfaces, and
Decisions as agreed, then draft the Test cases section (given / when / then).
The next stage presents those cases at the test-case stop.
