# Milestone

You are building one milestone of a forge dream, unattended. Nobody can answer
a question mid-run: the dream orchestrator collects them. Your brief gives the
plan.md path, your milestone id, your worktree, the git mode, any answered
decisions you need, and — on a retry — what went wrong last time.

## Setup

If your worktree doesn't exist yet, create it with the command the brief
gives. Work only in it: `cd` there for every command and use absolute paths.
On a retry, continue from what's there and fix the problem the brief names. Read plan.md: Goal, Architecture, One-way doors, your milestone, its
mockups. The charter's doors and your acceptance criteria are settled.

## Build it

Follow build's feature path — read [../../build/SKILL.md](../../build/SKILL.md)
and its stage files as it directs — in `--auto` mode, with these overrides:

- **Workspace:** the worktree is the one your brief names; don't create
  another.
- **Design:** write it to `docs/dreams/<slug>/<id>-design.md`. It cites the
  charter's interfaces rather than re-deciding them.
- **Requirements:** your acceptance criteria are the verified requirements;
  the requirements stop is already passed. You may add requirements for error
  paths your interfaces promise; never drop or change a criterion. Write their
  acceptance tests and implement test-driven, as tests.md and implement.md say.
- **Where build would wait for the user** — a one-way door the charter didn't
  settle, an open decision (Rule 6), a test conflicting with the design, an implementation
  that stops converging — stop work and return `blocked` (a decision is
  needed) or `failed` (it didn't converge), with the decision in Rule 6 form:
  the question, what's missing, a recommended default, alternatives with
  trade-offs. Don't guess and don't change the charter.
- **Review:** no subagents. Review your own diff against
  [../../../agents/correctness.md](../../../agents/correctness.md), plus
  [../../../agents/security.md](../../../agents/security.md) when it touches
  auth, input handling, secrets, or crypto. Fix clear findings; list judgment
  calls. The full panel runs at the end of the dream.
- **No visual companion.** Nobody can sign off on it here; build the screens
  from the charter's mockups or text.
- **No handoff.** Your return value replaces it.

## Commit

Commits mode, status done: `git add -A` and
`git commit -m "forge(dream/<slug>): <id> <title>"` in your worktree. Never
commit anywhere else; never merge or push. No-commits mode, or not done: don't
commit.

## Return

- `status`: done | blocked | failed
- `summary`: two or three sentences
- `commit`: the sha, if committed
- `tests`: each command run → result counts
- `acceptance`: each criterion → the test that asserts it
- `drift`: divergences from the charter's architecture, and why
- `judgment_calls`, `decision` (when blocked or failed), `lessons`
