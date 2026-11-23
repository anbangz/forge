# forge v2 backlog

Deferred findings from the 2026-11 build (all wording-level; controller triage
2026-11-22: none block real use). Plus v2 feature candidates.

## Deferred minors (from task reviews)

1. `marketplace.json` lacks `description` — `claude plugin validate` warns.
2. `install.sh` `ln -sfn` nests the symlink if the target pre-exists as a real
   directory. Fresh machines unaffected.
3. `evals/_shared/make-repo.sh` auth-diff block: unused `import re`. Also,
   `notes/api.py`'s docstring doesn't mention `admin_delete` (intentional — it's
   the planted backdoor).
4. Finding-format wording: `review/SKILL.md` adds a severity parenthetical and
   each persona tailors the evidence parenthetical, so the four files don't share
   one format string.
5. Standalone "never edit" wording vs the security persona's PoC exception —
   context resolves it; a path-scoped grader (R12) now guards the real rule.
6. The `## Judgment calls` / `## Clear` heading literals sit inside an indented
   bullet in `review/SKILL.md`; quoting them would make them harder to miss.
7. `build/SKILL.md`'s Stops list omits the spec diagram's 5th ⏸ (Handoff) while
   saying "and nowhere else".
8. `stages/handoff.md` item 3 adds "Skip this item if the task had no design.md"
   beyond the spec's verbatim text (a correct addition).
9. Ratchet message hard-codes "a public contract change, a one-way door" for
   judge robustness — reads stilted to real users. Revisit after real use.
10. Smoke RED never captured against the stub (reasoned sound; not evidenced).
11. Announce instruction duplicated in Classify and Rule 1 of `build/SKILL.md`.
12. `stages/conditional.md` cites Rule 3 where the small-path step-up is the
    right authority.
13. `stages/design.md`'s "at most one or two 🚪" could read as a quota; "keep
    every door the definition marks" would close it.
14. Two memory-dir attachments in `evals/build-tests-first/history.jsonl` embed
    an old scratch-path slug.
15. One approved tests-first case (list without tag) passes at stub stage and
    can never RED.
16. Stop-condition asymmetry: `verify.md` "denied twice" vs
    `tests.md`/`implement.md` "retry once".
17. `evals/build-bugfix/graders/no-service-edit.md` carries body text beyond the
    brief's frontmatter-only block (house style, inert).
18. Bug-fix escalation trigger "a signature" is broader than the contract-change
    guard's "public contract".
19. README eval commands don't say "from the repo root".

## Known limitations (documented in README, not fixable here)

- Eval-sandbox `git diff` fails (xcrun cache write denied); skills fall back to
  file reads. TMPDIR overrides don't help (shim uses DARWIN_USER_TEMP_DIR).
- Trace-scoped LLM graders see only the first 12 + last 12 messages of a run.
- Cold-start classification variance (feature vs small) — a rare flake source.
- OpenCode end-to-end parity unverified: provider (gpt-5.5 / grove-openai) failed
  the no-forge baseline in T1 and T8. Re-run `scripts/…`/README checks when it
  recovers: base fixture → `/forge-build` small change; auth-diff fixture →
  `/forge-review`.

## v2 candidates

- Claude Code `Stop` hook: refuse to finish while the new tests fail (approach C).
- Native read-only reviewer agents (Claude Code + OpenCode agent definitions).
- OpenCode enforcement plugin for parity with Claude Code hooks.
- Eval coverage for spike, data-migration, ops-readiness, UX persona, and the
  security PoC path.
- Team distribution (marketplace) if this graduates beyond personal use.
- Untag the judge-robustness phrasings (item 9) once real usage shows whether
  they're needed.
