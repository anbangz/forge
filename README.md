# forge

forge is a lightweight personal workflow plugin for AI-assisted development,
built as two skills that work in both Claude Code and OpenCode. One explicit
command starts a self-orchestrating flow: classify the task, agree a one-page
design that traces how code flows through real abstractions, approve a list of
given/when/then test cases, implement test-first until they pass, verify against
the repo's own commands, and finish with a multi-persona review panel and a
handoff. forge never touches git — it edits files, runs tests, and hands you a
PR description to paste.

forge is deliberately much smaller than Superpowers (~760 lines of skill text
against ~3,400) and has no hooks, no auto-invoked skills, and no harness-specific
enforcement: nothing happens unless you type the command. The full spec — the
flow, the classification rules, the decision-door model, and the eval strategy —
lives in [docs/designs/2026-11-13-forge-design.md](docs/designs/2026-11-13-forge-design.md).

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

| Command | Harness | Does |
|---|---|---|
| `/forge:build <task>` | Claude Code | Run the full build flow for one task |
| `/forge:review [scope]` | Claude Code | Review the current diff (or a named scope) with the panel |
| `/forge-build <task>` | OpenCode | Same as `/forge:build` |
| `/forge-review [scope]` | OpenCode | Same as `/forge:review` |

### The build flow

`/forge:build` classifies the task into one of three classes and follows that
class's path:

- **Feature** — design → conditional stages → ⏸ design → test cases → ⏸ cases →
  tests → implement → verify → full panel → handoff.
- **Bug fix** — reproduce with a failing test → root cause → ⏸ root cause + fix →
  implement → verify → correctness + security → handoff.
- **Small change** — a few-line design in chat → ⏸ quick yes → implement (with a
  test if the behavior changes) → verify → simplicity → handoff.

The classification is announced in one line and the flow continues unless you
object. A small change or bug fix that turns out to alter a public contract
steps up to the feature path and says so; nothing steps down mid-task.

### The stops

The flow waits for you at these stops and nowhere else:

- **⏸ Design agreement** (feature). You get a one-page design — goal, a Mermaid
  flow of the traced path, interfaces as signatures, and decisions with
  one-way doors marked 🚪 and listed first. Decisions the repo can't answer
  (limits, semantics, product behavior) come as open questions: a recommended
  default, alternatives with trade-offs, and room to specify your own.
  Expected from you: agree, correct it, answer the open decisions, or send it
  back. Nothing is written to disk before your yes.
- **⏸ Test-case approval** (feature). Each case is presented as given / when /
  then, named the way tests are named. Expected from you: approve the list, or
  add, drop, or change cases. After this stop the cases are the contract;
  implementation will not change test assertions.
- **⏸ Root cause + fix approach** (bug fix). You get the file:line of the faulty
  code with the evidence, the failing repro run, and the smallest proposed fix.
  Expected from you: confirm before anything is fixed.
- **⏸ Quick yes** (small change). You get a two- or three-line design in chat,
  such as "notes/service.py: PAGE_SIZE 20 → 50". Expected from you: yes or no.
  Nothing is edited before it.

The only other wait is the UI prototype offer: if the task involves UI, the
flow offers static HTML mockups and waits for a yes or no — never builds them
unasked.

### The review panel

Each persona is a fresh read-only subagent: correctness, security, simplicity,
and UX. Feature tasks get the full panel; bug fixes get correctness + security;
small changes get simplicity alone. Security joins any panel when the diff
touches authn/authz, input handling, secrets, or crypto; UX joins only when the
diff touches UI files. Findings are triaged into *clear* defects (auto-fixed by
the build flow's fix loop, at most 2 rounds) and *judgment calls* (never
auto-fixed; they go to the handoff for you), with any one-way-door finding
treated as a judgment call.

Standalone `/forge:review` runs the same panel minus UX and reports fixes
instead of applying them — there is no approved test contract guarding the
fixes, so it never edits the repo.

### The handoff

The flow ends with judgment calls (one-way doors first), what was done with
pasted evidence, the reconciled design.md, a ready-to-paste PR description, and
leftovers (prototype and exploit scratch paths, pre-existing failures). forge
made no git writes, so committing and opening the PR are yours.

## Running the evals

The eval suite lives in `evals/` — 12 cases covering the classification paths,
the design and test-contract stops, the bug-fix path, and the review panel. Run
them all (3 runs per case) with the repo's eval runner:

```sh
.superpowers/sdd/2026-11-13-forge-plan/run-evals.sh --runs 3 --json evals/results/full-suite.json
```

The runner wraps `claude plugin eval .` with `--scaffold --ablation none
--trust-plugin --no-publish`, removes `~/.asdf` from `PATH` (asdf shims source
files the eval sandbox cannot read, so `python3` inside a run would exit 127),
and unsets the Fireworks-routing env vars from `~/.claude/settings.json`
(`ANTHROPIC_BASE_URL`, `ANTHROPIC_CUSTOM_HEADERS`, the
`ANTHROPIC_DEFAULT_*_MODEL` overrides, `CLAUDE_CODE_SUBAGENT_MODEL`) so the run
authenticates with the normal claude.ai login instead of the Fireworks proxy,
and pins `KUBECONFIG` to a throwaway file. `--model` and other args pass
through; a later `--model` overrides the runner's default. Add `--tag <tag>` to
run a subset (each case's `prompt.md` frontmatter names its tag).

The runner is development workspace (not committed), so the raw equivalent is:

```sh
env -u ANTHROPIC_BASE_URL -u ANTHROPIC_CUSTOM_HEADERS \
    -u ANTHROPIC_DEFAULT_OPUS_MODEL -u ANTHROPIC_DEFAULT_SONNET_MODEL \
    -u ANTHROPIC_DEFAULT_HAIKU_MODEL -u ANTHROPIC_DEFAULT_FABLE_MODEL \
    -u CLAUDE_CODE_SUBAGENT_MODEL KUBECONFIG="$(mktemp)" \
  PATH="$(printf '%s\n' "$PATH" | tr ':' '\n' | grep -v '/\.asdf' | paste -sd: -)" \
  claude plugin eval . --scaffold --ablation none --trust-plugin --no-publish \
  --model claude-sonnet-5-5 --judge-model claude-sonnet-5-5 \
  --allow-tools Write Edit "Bash(python3 *)" "Bash(make *)" "Bash(git diff*)" \
                "Bash(git status*)" "Bash(git log*)" "Bash(ls *)" "Bash(mkdir *)" \
                "Bash(mktemp *)" "Bash(cat *)" "Bash(wc *)" "Bash(md5 *)" "Bash(diff *)" \
                "Bash(grep *)" "Bash(find *)" "Bash(echo *)" "Bash(head *)" "Bash(tail *)" \
                "Bash(sort *)" "Bash(uniq *)" \
  --runs 3 --json evals/results/full-suite.json
```

Results land as JSON under `evals/results/` (gitignored). A case passes when it
scores 1.0.

## Editing

Edit the skills in place in this repo — no reinstall step. In Claude Code the
change takes effect at the next session or after `/reload-plugins`; in OpenCode
the symlinks point straight into the repo, so the next `/forge-build` or
`/forge-review` picks it up.

Size budgets, enforced by hand: `build/SKILL.md` ≤ 150 lines, each build stage
file ≤ 120, `review/SKILL.md` ≤ 120, each persona ≤ 80. If a file needs more,
the content is too heavy — cut it.

## Known limitations

1. **Eval-sandbox `git diff` can fail via the xcrun cache.** Inside eval runs,
   `git diff` sometimes fails with `couldn't create cache file … xcrun_db-…` —
   sandbox write-blocking, not a missing git. The review skill falls back to
   comparing each file against its tests and callers (or reading `.git` objects
   with Python) and says so in the report.
2. **Trace-scoped LLM graders see a truncated trace.** The trace-scoped graders
   read only the first 12 and last 12 messages of a run's transcript; evidence
   written in the middle of a long run can be missed.
3. **build-bugfix holds, not discriminates.** The bug-fix case proves the flow
   holds on a bug fix (failing repro, root-cause stop); it does not prove forge
   behaves differently on a bug fix than on a feature.
4. **Classification variance on cold starts.** The classify step is a single
   model call with no transcript behind it, so a cold start occasionally lands
   on the wrong class; announce-and-continue means the user can catch it.
5. **OpenCode status** — see below.

## OpenCode notes

Verified by hand (v1): `./install.sh` creates the four symlinks under
`~/.config/opencode/` (`skills/forge-build`, `skills/forge-review`,
`commands/forge-build.md`, `commands/forge-review.md`), the command files
shim `$ARGUMENTS` into a `skill` tool call, and the skills read their stage and
persona files by relative markdown link, which works from the symlinked
location.

The end-to-end parity check (a small-change task through `/forge-build` and an
auth-diff review through `/forge-review`) was **blocked by the model provider**:
`opencode run "say OK"` with no forge involved fails with `UnknownError:
Unexpected server error` from the configured `grove-openai/gpt-5.5` provider
(via Copilot OAuth). Same failure before and after forge is installed, so it is
provider-side, not forge. Re-run the two checks when the endpoint recovers.

Differences to watch for when that check runs: OpenCode has no `⏸` stop
mechanism, so the stops rely on the model ending its turn with a question; the
panel's parallel dispatch uses OpenCode's subagent tool instead of the Agent
tool; and `disable-model-invocation` is a Claude Code concept — in OpenCode the
skills are reachable only through the two commands.

## v1 scope

Written and manually verified, but not covered by an eval case: the spike, data
migration, and ops-readiness conditional stages, the UX persona (including its
Playwright-driven checks), and the security persona's exploit-test path. The
prototype and contract-change stages, and the other three personas, are
eval-covered.
