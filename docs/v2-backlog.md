# forge backlog

v2 (2026-11-23) closed most of the v1 deferred minors. What's left, plus
candidates for v3.

## Resolved in v2

v1 deferred minors 1 (marketplace description), 2 (install.sh nesting), 3 (unused
import; the dep/contract fixtures are gone), 4 (one finding format across the
agents), 6 (heading literals), 7 (Stops list), 9 (stilted step-up phrasing,
removed), 11 (duplicate announce), 12 (Rule 3 citation), 13 ("one or two 🚪"
quota wording), 14/15 (history-based cases removed), 16 (retry asymmetry,
removed), 18 (bug-fix escalation now cites the public-contract rule), 19 (README
says "from the repo root"). The v2 candidate "native read-only reviewer agents"
is done. "Untag judge-robustness phrasings" is done.

## Open

- OpenCode end-to-end parity is still unverified (the provider failed the
  no-forge baseline). Re-run when it recovers: base fixture → `/forge-build`
  small change; auth-diff fixture → `/forge-review`; a toy `/forge-dream`.
- The `forge:ux` agent inherits all tools because the Playwright MCP tool names
  depend on how Playwright is installed. Its read-only rule is prose only.

## Known limitations (documented in README)

- Cold-start classification variance (feature vs small).

## Candidates

- Dream: a scheduled or `/loop`-driven runner that resumes a dream unattended
  and notifies when the decision queue needs the user.
- Dream: per-milestone PRs (stacked) instead of one branch, for teams.
- Team distribution (marketplace) if this graduates beyond personal use.
- Dropped from v1's list: a `Stop` hook that refuses to finish while tests fail.
  Current models keep the tests-as-contract rule without enforcement, so it isn't
  worth the upkeep.
