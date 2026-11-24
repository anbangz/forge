# Workspace

Where forge reads its settings and where it writes. Shared by build and dream.

## Config

If `.forge.md` exists at the repo root, read it. Each line is `key: value`;
every key is optional, and a value there wins over detection:

- `test`, `lint`, `typecheck` — the commands verify runs (`none` = not configured)
- `designs` — where design docs go (default: the repo's convention, else
  `docs/designs/`)
- `worktrees` — where worktrees go (see below)
- `panel` — review overrides, e.g. `always security`, `never ux`
- `dream-parallel` — how many dream milestones may run at once (default 3)

## The worktree

All forge development happens in a git worktree, never in the user's checkout.
Create it just before the flow writes its first file — the repro test (bug
fix), design.md (feature), or the edit after the quick yes (small change).
Reading and planning happen before that, in place.

Location, first match wins:

1. `worktrees:` in `.forge.md`.
2. A location CLAUDE.md, AGENTS.md, or CONTRIBUTING names for worktrees.
3. Where the repo's existing worktrees live (`git worktree list`, excluding the
   main checkout), or an existing `.worktrees/`, `worktrees/`, or
   `.claude/worktrees/` directory at the repo root.
4. `.worktrees/` at the repo root.

If the location is inside the repo and `git check-ignore` says it isn't
ignored, add it to `.git/info/exclude` — never edit `.gitignore` for this.

Create it from the current HEAD: `git worktree add <location>/<slug> -b
forge/<slug>`, with a short kebab-case slug from the task. If the session is
already in a worktree made for this task, use that one instead.

Move into it — in Claude Code, EnterWorktree with `path`; elsewhere `cd` and use
absolute paths — and announce the path and branch in one line. From here on,
every edit, test run, and review happens in the worktree.

If the user's checkout has uncommitted changes in files the task touches, ask
whether to carry them over before creating the worktree; a fresh worktree
starts from HEAD without them.

## Git

Allowed git writes: creating the worktree and its `forge/` branch, and — in
dream, only with the user's yes at the charter — commits and merges on dream's
own `forge/dream-*` branches, and removing a milestone's worktree and branch
once it is merged. Never commit to, reset, rebase, or stash on the user's
branch; never push; never delete any other branch or worktree.
Read-only git is always fine. The handoff names the worktree and branch;
committing, merging, and `git worktree remove` are the user's.
