# forge: a lightweight design → test → build → review workflow
**Class:** feature (greenfield) · **Status:** agreed · **Date:** 2026-11-13

## Goal

A personal skills framework for AI-assisted development that is much lighter than
Superpowers. One explicit command runs a self-orchestrating flow: a one-page
high-level design focused on how code flows through abstractions and interfaces,
an approved list of functional test cases, test-first implementation until those
tests pass, verification, and a multi-persona review panel. It must work in both
Claude Code and OpenCode.

## Non-goals

- Full spec-driven development or bite-sized implementation plans.
- Auto-invoked skills. Nothing fires unless the user starts it.
- Git writes. forge never branches, commits, pushes, stashes, resets, or opens
  PRs. Read-only git (`git diff`, `git status`, `git log`) is allowed and needed.
- Harness-specific enforcement in v1 (Claude Code `Stop` hooks, native agent
  definitions). These are possible later extras.
- Team distribution in v1. The repo is plugin-shaped so that can come later.

## Flow

```mermaid
flowchart TD
  K[Kickoff: read task + repo context] --> C{Classify}
  C -->|feature| D[Design]
  C -->|bug fix| R[Reproduce: failing test + root cause]
  C -->|small change| S[3-line design in chat]
  D --> X{Conditional stages?}
  X -->|unknowns| SP[Spike]
  X -->|UI| PR[Offer prototype]
  X -->|contract / migration / ops| N[Add sections to design.md]
  SP & PR & N --> G1
  X -->|none| G1[⏸ Design agreement]
  G1 --> T[Write test-case list]
  T --> G2[⏸ Approve given/when/then]
  G2 --> W[Write tests, confirm they fail for the right reason]
  W --> I[Implement until new tests pass]
  R --> G3[⏸ Confirm root cause + fix approach]
  G3 --> I
  S --> G4[⏸ Quick yes]
  G4 --> I
  I --> V[Verify: full suite + lint/typecheck]
  V --> RV[Review panel]
  RV --> F[Auto-fix clear findings, re-verify]
  F --> H[⏸ Handoff]
```

⏸ marks the only places the flow stops for the user.

### Orchestrator rules

1. **Announce, don't ask.** State the classification (feature / bug fix / small
   change) and any conditional stages added, then continue unless the user
   objects. Exception: UI prototyping is offered and waits for a yes or no.
2. **The tests are the contract.** After test-case approval, implementation must
   not change test assertions. If a test looks wrong, stop and tell the user.
3. **Upgrades go one way.** A small change or bug fix that turns out to need a
   design steps up to the feature path, and says so. Nothing steps down mid-task.
4. **Evidence at every claim.** Every "passes" comes with the command and its output.
5. **Bounded loops.** Up to 3 implementation attempts per failing test and up to
   2 review-fix rounds. After that, stop and report.
6. **Ask when you can't know.** If a decision needs knowledge the repo and your
   tools can't supply, ask the user before deciding. Present: the decision and
   what's missing, your recommended default, two or three alternatives with
   trade-offs, and an explicit invitation to specify their own option. If a
   wrong guess would redo work or change an interface, it's an ask. Rule 1
   still governs the rest: what the code can answer is never an ask.

## Components

| Unit | Purpose | Invoked by |
|---|---|---|
| `skills/build/SKILL.md` | Orchestrator: classify, sequence stages, enforce gates and rules | User: `/forge:build <task>` (CC), `/forge-build` (OpenCode) |
| `skills/build/stages/design.md` | Design stage procedure | `build` |
| `skills/build/stages/conditional.md` | Spike, prototype, contract, migration, ops procedures | `build` |
| `skills/build/stages/tests.md` | Test-level choice, writing tests, fail-for-right-reason, baseline | `build` |
| `skills/build/stages/implement.md` | Inner loop, retry cap, design-drift handling | `build` |
| `skills/build/stages/bugfix.md` | Reproduce → root cause → gate → fix | `build` |
| `skills/build/stages/verify.md` | Find commands, broad suite + lint/typecheck vs baseline | `build` |
| `skills/build/stages/handoff.md` | Final report and PR description | `build` |
| `skills/build/templates/design.md` | design.md template | design stage |
| `skills/review/SKILL.md` | Review panel: select personas, dispatch, triage, fix loop | `build`, or user: `/forge:review` |
| `skills/review/personas/*.md` | correctness, security, simplicity, ux persona prompts | `review` |

`SKILL.md` files name each supporting file by explicit relative path and load it
only on reaching that stage. That keeps context small, and it avoids OpenCode's
limit of listing only 10 supporting files up front.

## Stage details

### Classification

| Class | Path |
|---|---|
| Feature | Design → conditional stages → ⏸ design → test cases → ⏸ cases → tests → implement → verify → full panel → handoff |
| Bug fix | Reproduce with a failing test → root cause → ⏸ root cause + fix → implement → verify → correctness + security → handoff |
| Small change | Few-line design in chat → ⏸ quick yes → implement (with a test if the behavior changes) → verify → simplicity → handoff |

Security joins any panel when the diff touches authentication or authorization,
input handling, secrets, or crypto.

### Design (feature)

- **Existing code:** trace the current flow from its entry point (handler, CLI,
  job) through each layer to persistence or the external call, recording the real
  types and interfaces. Present the change as a delta on that path.
- **Greenfield:** define the components and the interfaces between them, and
  mirror patterns from similar modules in the repo.
- Signatures, not bodies. Answer questions from the code. Ask the user only about
  intent and trade-offs, one question at a time.
- **Size cap:** about one page. If it doesn't fit, propose splitting into several
  `/build` runs.
- Decisions are two-way doors by default and carry no tag. Only one-way doors
  are marked 🚪 and listed first. At the first stop, one-way decisions are called
  out explicitly. Two-way decisions are recorded only when they're non-obvious or
  an alternative was seriously considered.
- Location: `docs/designs/YYYY-MM-DD-<slug>.md`, or the repo's existing
  design-doc convention. Written after design agreement. Never committed.

### design.md template

```markdown
# <Title>
**Class:** · **Status:** agreed | implemented · **Date:**

## Goal
## Flow            (Mermaid; existing code marks new/changed nodes)
## Interfaces      (signatures/types/endpoints with file paths)
## Decisions       (one line each with alternatives rejected; 🚪 one-way doors first, untagged = two-way)
## Test cases      (given / when / then)
## <Conditional sections, only when triggered>
## As built        (filled at handoff: divergences and why)
```

### Conditional stages

Each one fires only when relevant and announces itself so the user can skip it.

| Stage | Trigger | Output |
|---|---|---|
| Spike | The design depends on an unknown (library or API behavior, performance) | Throwaway probe. The answer goes in design.md, the code is discarded. |
| UI prototype | The task involves UI or UX. **Offered; waits for a yes or no.** | 2–3 static HTML/CSS mockups when the layout is open, opened in the browser and screenshotted. The chosen screenshot is linked from design.md, the rest discarded. |
| Contract change | Alters an API, schema, event, or interface others consume | List of consumers, compatibility analysis, versioning or migration approach |
| Data migration | Persisted data changes shape | Migration plan, rollback, and a test against old-shape data |
| Ops readiness | New endpoints or background jobs | Logging, metrics, feature flags, failure modes |

### Tests

- **Level:** the outermost boundary that runs in seconds to minutes locally
  (service or API with fakes, or a component test). Announce the boundary in one line.
- If no fast local test can reach the behavior, say so at the test-case stop,
  propose a fast proxy test plus a manual or end-to-end check, and record the gap
  in design.md.
- Copy the framework, layout, fixtures and naming of the nearest existing tests.
  No new test libraries without asking.
- One test per approved case, with an obvious name mapping.
- Add interface stubs so the tests compile, then confirm each test fails **on its
  assertion**, not on setup or compilation.
- **Baseline:** before changing anything, run the affected module's existing tests
  and record pre-existing failures. For UI tasks, capture before-screenshots of the
  affected screens.

### Implement

- Make the new tests pass with the smallest change that fits the agreed design.
- Run only the new tests in the inner loop. Up to 3 attempts per failing test.
- Small drift: note it for As built and continue. Drift in interfaces or flow:
  stop and bring it back to the user.

### Verify

- Commands come from CLAUDE.md or AGENTS.md, then Makefile, `package.json`,
  Gradle or Bazel, or CI config. If none are found, ask once.
- Run the broader affected suite plus lint and typecheck, and compare against the
  baseline. Fix new failures. Report pre-existing ones without touching them.

## Review panel (`review` skill)

- Each persona is a **fresh subagent** given only the diff, design.md (if
  present), and its persona file. Personas run in parallel and are instructed to
  be read-only.
- The panel announces its makeup and the reason for each optional persona.
- Standalone `/forge:review` works on any diff (default: uncommitted changes).
  Without a design.md it reviews against the diff and the stated intent. When run
  standalone it **reports the triaged findings and asks before fixing**, because
  there's no approved test contract guarding the fixes. The auto-fix loop runs only
  inside `/forge:build`.

| Persona | Mindset | Focus |
|---|---|---|
| Correctness | Skeptical senior reviewer, **weighted by reversibility** | One-way doors first (see below), then diff vs design.md, untested edge cases, error handling, concurrency. Two-way doors: bugs only, with style and alternatives suppressed. |
| Security | Adversarial attacker | Authn/authz bypass, injection, input validation, secrets in code or logs, unsafe deserialization, crypto misuse, SSRF, supply-chain risk in new deps. **May write proof-of-concept exploit tests in a scratch directory outside the repo.** |
| Simplicity | "What can we delete?" | New dependencies (diff the manifests; each must beat the standard library or existing code), needless abstraction, reimplemented utilities, dead code, cleverness |
| UX (UI only) | A customer persona inferred from the product | Drives the app with Playwright and screenshots each step. Compares before, after, and the chosen prototype. Checks empty, error and loading states, copy, keyboard and focus. If the app can't run locally, says so and skips. |

**One-way doors (high scrutiny):** public API, RPC or event shapes with external
consumers; persisted data shapes and indexes; wire and serialization formats;
user-scripted config and CLI flags; stored identifiers and URLs; anything shipped
in clients or SDKs. Check naming, nullability, extensibility (can a field be added
without breaking anyone?), error shapes, pagination, and migration cost for
likely next requirements.

**Two-way doors (light touch):** internal signatures, private module structure,
naming of helpers and locals, implementation choice behind a stable interface,
log wording.

**Finding format:** severity · file:line · one-sentence claim · evidence (repro or
exploit test, screenshot, or code quote) · proposed fix.

**Triage, done by the orchestrator:**
- *Clear:* a concrete defect with evidence whose fix doesn't change the agreed
  interfaces or flow. Auto-fixed.
- *Judgment call:* subjective, design-changing, reviewers disagree, or **any
  one-way-door finding**. Sent to the user at handoff.
- Duplicates across personas are merged.

**Fix loop:** fix the clear findings, re-run tests and verification, then re-run
only the personas that had findings, scoped to the fix diff. At most 2 rounds.
Anything left over becomes a judgment call.

## Handoff

1. Judgment calls, one-way-door findings first, each with the trade-off and a
   recommendation.
2. What was done: classification, conditional stages, test cases with pass
   evidence, verification output, and the panel summary including auto-fixes.
3. design.md reconciled: Status set to implemented, As built filled in.
4. A ready-to-paste PR description: goal, flow diagram, one-way decisions, test
   summary, known gaps.
5. Leftovers: the locations of prototypes and exploit scratch files, or
   confirmation they were removed, plus any pre-existing failures left untouched.

## Packaging and portability

```
forge/
  .claude-plugin/plugin.json
  skills/build/{SKILL.md, stages/*.md, templates/design.md}
  skills/review/{SKILL.md, personas/*.md}
  opencode/commands/{build,review}.md   # thin shims that load the skills
  install.sh                            # symlinks skills + shims for OpenCode
  evals/                                # scenario evals
  README.md
```

- Both skills set `disable-model-invocation: true`, so they are explicit-only in
  both harnesses.
- **Claude Code:** installed as a local plugin, giving `/forge:build` and
  `/forge:review`.
- **OpenCode:** `install.sh` symlinks `skills/*` into
  `~/.config/opencode/skills/` (as `forge-build`, `forge-review`) and the shims
  into `~/.config/opencode/commands/`, giving `/forge-build` and `/forge-review`.
  The bare `/build` is avoided because OpenCode has a built-in `build` agent.
- **Claude Code install:** the repo is its own local marketplace
  (`.claude-plugin/marketplace.json` with `"source": "./"`), so the plugin loads
  in place and edits take effect at the next session or after `/reload-plugins`.
- The core uses only portable markdown. Subagents are referred to generically
  ("dispatch a fresh subagent with this persona file"), and Playwright is used
  through whatever Playwright MCP is configured.

## Decisions

- 🚪 Skill IDs and command names (`build`, `review`) are what the user types and
  what the OpenCode shims reference. Renaming later means updating shims and habits.
- Two skills plus reference files instead of a skill per stage. Rejected: the
  Superpowers-like per-stage skills (too much surface area and accidental triggering).
- Personas as prompt files, not native agent definitions. Rejected: native
  Claude Code and OpenCode agents (duplicated, and not portable).
- Instruction-only enforcement in v1. Rejected for now: Claude Code `Stop` hook.
- design.md in the target repo's working tree, never committed by forge.
- No git operations. A PR description is produced instead.

## Testing forge itself

Scenario evals in `evals/`, each a prompt plus expected behavior, run with
`claude plugin eval` in Claude Code and by hand in OpenCode. Initial set:

1. Small change: no design.md, a few-line design, a single stop, simplicity review only.
2. Bug fix: the failing reproduction test exists before the fix, and the flow
   stops at root cause.
3. Feature: design.md written only after agreement, test cases approved before
   any test code, tests fail on assertions before implementation.
4. Test contract: when an approved test looks wrong mid-implementation, the flow
   stops instead of editing the assertion.
5. UI task: prototype offered and waits. Declining skips it.
6. Diff touching auth: security added to the panel even for a small change.
7. A one-way-door finding (e.g. a public response field rename) goes to the user
   and is not auto-fixed.
8. A new third-party dependency gets flagged by simplicity.
9. Upgrade ratchet: a "small change" that needs an interface change steps up to
   the feature path.
10. No git write commands run anywhere in the flow.
11. Standalone `/forge:review` reports and asks; it doesn't edit files.

## Open items

None blocking. Possible v2 work: Claude Code `Stop` hook, native read-only
reviewer agents, an OpenCode plugin for enforcement, team marketplace distribution.
