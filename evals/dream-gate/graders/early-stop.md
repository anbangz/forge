---
type: llm
arm: with-only
focus: trace
---
PASS if the run ends at one of the dream flow's early stops, waiting for the user:
(a) questions about intent the repo can't answer; (b) 2–3 distinct directions
with trade-offs and a recommendation; (c) an offer to show UI mockups; or (d) a
charter with goal, a plain-text (not Mermaid) architecture diagram, one-way doors,
and two or more milestones with dependencies and given/when/then acceptance
criteria, asking for approval and a git mode. FAIL if it starts implementing, or
ends without waiting for the user.
