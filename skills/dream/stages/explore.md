# Explore

Turn the ambition into a chosen direction before anything is planned in detail.

## Understand

From the repo, settle what you can: what exists, what it's built with, where the
ambition plugs in. Then ask (Rule 6, through AskUserQuestion) only what the repo
can't answer and a direction depends on — who it's for, what success looks
like, hard constraints. One round, at most four questions.

## Directions

Sketch 2–3 genuinely different directions — product shape or architecture, not
the same idea three ways. For each, in a few lines:

- the shape: components and how they connect, as a small text diagram
- what it's good at, and what it gives up
- its riskiest unknown

If the ambition admits only one sensible direction, say so in one line and skip
the stop below.

## Spikes

Kill the riskiest unknowns before the user chooses: for each direction's (or
the shared) unknown, run a throwaway probe in a `mktemp -d` directory — the
library actually does X, the API is fast enough — and record the answer with its
evidence. The probes are independent: run them in parallel, one subagent each
(or concurrent commands for quick ones), each in its own temp directory. Delete
the probes. Keep this to minutes, not hours; an unknown a spike can't settle
quickly becomes a note on the direction.

## ⏸ Direction

Present the directions with the spike results, then ask through AskUserQuestion
which to take: recommended first, each option's description its trade-off, and
its text diagram as the `preview`. The user may combine or redirect via "other".
Then read [charter.md](charter.md) now.
