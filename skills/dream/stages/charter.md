# Charter

The one deep alignment point. Everything the run does unattended rests on it,
so it is specific where a wrong guess would be expensive and silent elsewhere.

## Draft

Using the headings of [../templates/plan.md](../templates/plan.md):

- **Goal** and **Non-goals** — a few lines each.
- **Architecture** — the chosen direction as a text diagram (build's design
  template shows the format: real or planned symbols and files, `+` new, `*`
  changed), plus the main interfaces as signatures.
- **One-way doors** — every one-way decision across the whole effort (build's
  design stage defines them), each settled here with the alternative rejected
  and why it's one-way, as build's design stage words it. Unsettled ones are
  open decisions at the stop.
- **Milestones** — each sized to one `/forge:build` feature run (a one-page
  design, one test contract), riskiest and most foundational first. For each:
  id (`M1`…), title, goal, depends-on, the areas or files it touches, and 2–5
  acceptance criteria as key functional requirements — one observable behavior
  each, in the user's or caller's terms, as build's tests stage writes them; no
  test cases. Milestones that touch the same files depend on each other, or are
  merged into one.
- **Critical path** — the longest dependency chain, and which milestones can
  run alongside it. Keep chains short: split a milestone if it serializes work
  that could proceed in parallel.
- **Definition of done** — what the finished dream demonstrably does.
- **Budget** — a cap on build attempts, retries included (default: the
  milestone count + 2), after which the run stops and reports.
- **Execution** — git mode and parallelism, below.

## Execution choices

- **Git mode.** *Commits (recommended)*: the dream works on its own branch
  `forge/dream-<slug>` in a worktree, each milestone lands as a commit on it,
  and parallel milestones get their own `forge/dream-<slug>-m<N>` branch and
  worktree, merged in when they pass. Nothing is pushed and the user's branch
  is never touched. *No commits*: one worktree, uncommitted, milestones strictly
  serial — the build rules, at the cost of speed and checkpoints.
- **Parallelism.** In commits mode, each milestone starts as a subagent the
  moment its dependencies are merged, through a dynamic workflow, up to 3 at
  once (`.forge.md` `dream-parallel` overrides). Say which milestones can start
  at once.

## UX mockups (optional)

Only when the dream has a user-facing interface whose key screens are still
open. Read the "Optional, with signoff" section of
[../companion/README.md](../companion/README.md) now and suggest basic mockups
of those screens as it says, as its own question before the charter stop. The
charter is complete without them. Nothing starts before a yes; on no, the
charter describes the screens in text and the offer isn't repeated.

On yes, follow the rest of that README: the main screens as wireframes, 2–3
options where the layout is genuinely open, and the user's pick for each. Keep
the chosen screens for `docs/dreams/<slug>/mockups/`; the milestones that build
those screens cite them.

## ⏸ The charter stop

Present the charter. Then one AskUserQuestion call:

1. "Approve this charter?" — Approve (Recommended) / Approve with changes I'll
   describe / Rework the milestones.
2. "Git mode for this dream?" — Commits on a dream branch (Recommended) / No
   commits, serial only.
3. One question per open one-way door, in Rule 6 form, its description saying
   why it's one-way (spill into a second call if there are more than two).

Nothing is written before the approval.

## After approval

Create the dream worktree (workspace.md location rules, name `dream-<slug>`,
branch `forge/dream-<slug>`). Write `docs/dreams/<slug>/plan.md` there from the
template, with the answers folded in, every milestone `pending`, and the
mockups saved. In commits mode, commit it as the dream's first commit. Then read
[run.md](run.md) now.
