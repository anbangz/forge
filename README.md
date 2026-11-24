# forge

forge is a lightweight personal workflow plugin for AI-assisted development, as
three user-invoked skills that work in Claude Code and OpenCode:

- **`/forge:build`** — one task: classify it, agree a one-page design that traces
  how code flows through real abstractions, approve a list of given/when/then test
  cases, implement test-first until they pass, verify with the repo's own
  commands, then a review panel and a handoff.
- **`/forge:review`** — the review panel on the current diff, report only.
- **`/forge:dream`** — an ambitious, multi-milestone effort: explore directions,
  agree one charter, then build milestone by milestone — independent milestones
  in parallel through a dynamic workflow — with a decision queue instead of
  constant check-ins.

All development happens in a git worktree; your checkout is never touched. There
are no hooks and no auto-invoked skills: nothing happens unless you type a
command. The v1 spec is
[docs/designs/2026-11-13-forge-design.md](docs/designs/2026-11-13-forge-design.md);
what changed in v2 and why is in
[docs/designs/2026-11-23-forge-v2.md](docs/designs/2026-11-23-forge-v2.md).

## Install

**Claude Code** — from GitHub (any machine):

```sh
claude plugin marketplace add anbangz/forge
claude plugin install forge@forge-local
```

**Claude Code** — from a local clone (loads the plugin in place, so edits take
effect at the next session, or immediately after `/reload-plugins`):

```sh
git clone https://github.com/anbangz/forge ~/code/forge
claude plugin marketplace add ~/code/forge
claude plugin install forge@forge-local
```

**OpenCode** (symlinks the skills and commands into `~/.config/opencode/`):

```sh
./install.sh
```

## Usage

| Command | Does |
|---|---|
| `/forge:build <task>` | Run the build flow for one task |
| `/forge:build --auto <task>` | Same, passing the stops unless a one-way door, open decision, or test conflict needs you |
| `/forge:build resume [design.md]` | Continue an interrupted feature run from its design.md |
| `/forge:review [scope]` | Review the current diff (or a named scope) with the panel |
| `/forge:dream <ambition>` | Start a dream |
| `/forge:dream status [slug]` / `resume [slug]` | Show a dream's state / continue it |

In OpenCode the commands are `/forge-build`, `/forge-review`, `/forge-dream`.

Whenever forge needs you to choose — an open decision, a stop, a mockup — it asks
through Claude Code's AskUserQuestion dialog, recommended option first, with
"other" for your own answer. In OpenCode it asks in plain text.

### Worktrees and git

forge creates a worktree just before its first write — on branch
`forge/<slug>` — in the first location that applies: `worktrees:` in `.forge.md`,
a location your CLAUDE.md / AGENTS.md / CONTRIBUTING names, where your existing
worktrees live, or `.worktrees/` at the repo root (added to `.git/info/exclude`,
never `.gitignore`). `/forge:build` makes no commits: the handoff gives the
worktree path and branch, and committing, merging, and `git worktree remove` are
yours. `/forge:dream` commits per milestone on its own `forge/dream-<slug>`
branches only if you choose that at the charter. forge never pushes and never
touches your branch.

### The build flow

`/forge:build` classifies the task and follows that class's path:

- **Feature** — design → conditional stages → ⏸ design → test cases → ⏸ cases →
  tests → implement → verify → full panel → handoff.
- **Bug fix** — reproduce with a failing test → root cause → ⏸ root cause + fix →
  implement → verify → correctness + security → handoff.
- **Small change** — a few-line design in chat → ⏸ quick yes → implement (with a
  test if the behavior changes) → verify → simplicity → handoff.

The class is announced in one line and the flow continues unless you object. A
small change or bug fix that turns out to alter a public contract steps up to
the feature path and says why; nothing steps down.

The stops:

- **⏸ Design agreement** (feature) — goal, the traced flow as a plain-text call
  tree (readable in any terminal), interfaces as signatures, and decisions with
  one-way doors marked 🚪 and listed first. Decisions the repo can't answer come
  as open questions with a recommended default and alternatives. Nothing is
  written before your yes.
- **⏸ Test-case approval** (feature) — given / when / then cases, named the way
  the tests will be. After this the cases are the contract: implementation never
  changes their assertions.
- **⏸ Root cause + fix** (bug fix) — file:line of the fault with evidence, the
  failing repro, and the smallest fix.
- **⏸ Quick yes** (small change) — e.g. "notes/service.py: PAGE_SIZE 20 → 50".

The only other wait is the optional UI prototype: when the layout is an open
question, forge suggests mockups in the visual companion and runs it only on
your yes (never under `--auto`).

Feature runs keep a Progress line in design.md, so `resume` can pick up an
interrupted run.

### The review panel

Each persona is a fresh read-only subagent, defined as a plugin agent so its tool
list enforces read-only access: `forge:correctness`, `forge:security` (may
write exploit proofs under `mktemp -d` only), `forge:simplicity`, and `forge:ux`
(drives the app with Playwright). Features get the full panel, bug fixes
correctness + security, small changes an inline simplicity pass with no subagent.
Security joins any panel touching authn/authz, input handling, secrets, or
crypto; UX only when UI files change. Findings are triaged into *clear* defects
(fixed by build's fix loop, at most 2 rounds) and *judgment calls* (never
auto-fixed; any one-way-door finding is one). Standalone `/forge:review` runs
correctness, security, and simplicity and reports fixes instead of applying them.

### The handoff

Scaled to the class: judgment calls, what was done with one-line evidence per
run, design.md reconciled, a ready-to-paste PR description, where the work is
(worktree, branch, leftovers), and lessons about the repo, which forge offers to
add to CLAUDE.md / AGENTS.md / `.forge.md`.

## Dreams

`/forge:dream` is for work too big for one build — a new app, a subsystem, a
large refactor:

```text
explore ─▶ ⏸ direction ─▶ charter (+ mockups) ─▶ ⏸ charter
   └─▶ run: wave of ready milestones ─▶ merge ─▶ integrate ─▶ next wave
          └─ blocked? ─▶ decision queue ─▶ ⏸ decisions (when nothing else can run)
   └─▶ finish: full panel ─▶ demo ─▶ handoff
```

- **Explore** — 2–3 genuinely different directions, each with its riskiest
  unknown settled by a quick throwaway spike; you pick one.
- **Charter** — goal, non-goals, a text architecture diagram, every one-way door
  settled, milestones sized to one build each with dependencies and
  given/when/then acceptance criteria, waves, definition of done, budget, and git
  mode. If the dream's key screens are still open, forge may suggest basic
  mockups in the visual companion — optional, and only on your yes. This is the
  one deep alignment point.
- **Run** — each wave's ready milestones run as subagents, each in its own
  worktree, through a dynamic workflow (`skills/dream/workflow/wave.js`), up to
  3 at once; an independent agent checks each one before it is merged.
  Milestones run build's feature path on autopilot; anything that would need you
  becomes a queued decision, and other milestones keep going. Each wave ends
  with an integration run.
- **Finish** — the full panel on the whole dream diff, a demo of the definition
  of done, and a handoff with a PR description.

State lives in `docs/dreams/<slug>/plan.md` inside the dream's worktree, so
`status` and `resume` work across sessions. Without the Workflow tool (OpenCode),
milestones run one at a time.

### The visual companion

`skills/dream/companion/` is a small, stdlib-only take on the superpowers visual
companion: `serve.py` serves the newest mockup fragment from a session directory
on 127.0.0.1 (with a per-session key), wraps it in a light/dark wireframe theme,
reloads the tab when a new screen lands, and records clicks for the next turn.
Needs only `python3`.

It is optional in both flows and costs real time, so forge treats it as an
investment you sign off on. It's suggested only when a question is genuinely
visual (`/forge:build`'s UI prototype, a dream's charter), as its own question
with the cost stated. Nothing starts before your yes, a no isn't asked again,
and it never runs where nobody can sign off (`--auto`, dream milestones).

## Per-repo config

An optional `.forge.md` at the repo root, one `key: value` per line; every key is
optional and wins over detection:

```text
test: make test
lint: make lint
typecheck: none
designs: docs/designs
worktrees: .worktrees
panel: always security
dream-parallel: 2
```

## Running the evals

Six cases in `evals/`: the outcome case (`build-outcome`, judged on the final code
and tests), the three stop checks (`build-feature-gate`, `build-small`,
`build-bugfix`), `review-auth`, and `dream-gate`. From the repo root:

```sh
scripts/run-evals.sh --runs 3 --json evals/results/full-suite.json
```

Every run includes the no-plugin baseline (`claude plugin eval`'s default
`--ablation with-without`), so the report shows forge's score delta over plain
Claude. Graders marked `arm: with-only` (the stops, no early writes) show whether
forge fired but don't count toward that delta; the outcome and review-finding
graders count for both arms. Use the delta when deciding whether a piece of
forge earns its place: delete it, re-run, keep it only if the score drops.

`scripts/run-evals.sh` is machine-specific: it strips `~/.asdf` from `PATH` (the
eval sandbox can't read asdf's shims), puts the Command Line Tools' real `git`
ahead of macOS's `xcrun` shim (which can't write its cache in the sandbox, and
forge needs git for its worktree), unsets the Fireworks-routing env vars so
the run uses the claude.ai login, pins `KUBECONFIG` to a throwaway file, and
grants the tools the flow needs. `--tag`, `--case`, `--runs`, and `--model` pass
through. Results land under `evals/results/` (gitignored); a case passes at 1.0.

Don't word the skills to suit a grader; when a grader and good wording disagree,
loosen the grader.

## Editing

Edit the skills in place — no reinstall step. Claude Code picks changes up at the
next session or after `/reload-plugins`; OpenCode's symlinks point into the repo.

Size budgets, enforced by hand: each `SKILL.md` ≤ 150 lines, each stage file ≤
120, each agent ≤ 80. If a file needs more, the content is too heavy — cut it.

## Known limitations

1. **Trace-scoped LLM graders see a truncated trace** — the first and last 12
   messages of a run.
2. **Classification variance on cold starts.** A cold start occasionally picks
   the wrong class; announce-and-continue means you can catch it.
3. **Dream is uneval'd past the charter.** `dream-gate` covers the early stops;
   the run, merge, and decision-queue paths are verified by hand only.
4. **OpenCode** — see below.

## OpenCode notes

`./install.sh` links `skills/forge-{build,review,dream}` and
`commands/forge-{build,review,dream}.md` under `~/.config/opencode/`, refusing to
overwrite a real directory. The command files hand `$ARGUMENTS` to a `skill`
tool call; skills load stage and agent files by relative link.

Differences from Claude Code: there's no AskUserQuestion, so choices are asked
in plain text; no plugin agents, so the panel uses generic subagents told to read
`agents/<persona>.md`; no Workflow tool, so dream milestones run serially; and
`disable-model-invocation` doesn't apply — the skills are reachable only through
the commands. The v1 end-to-end parity check was blocked by the model provider
(`UnknownError` from the configured provider with no forge involved) and still
needs re-running.
