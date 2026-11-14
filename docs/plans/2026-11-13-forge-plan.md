# forge Implementation Plan

> **For the implementer:** Work task by task, in order. Each task is eval-first:
> write the eval case(s), run them against the stub or previous state and watch
> them fail, write the skill content, and re-run until they pass. Steps use
> checkboxes (`- [ ]`). There are no commit steps, because git is the user's.
> Stop at the end of each task for a quick user check.

**Goal:** Build forge, a two-skill plugin (`build`, `review`) that runs a light
design → test-contract → implement → verify → persona-review flow in Claude Code
and OpenCode.

**Architecture:** One orchestrator skill (`skills/build`) loads stage files on
demand, and a second skill (`skills/review`) dispatches fresh subagents with
persona prompt files. Everything is portable markdown. Claude Code loads the repo
in place as its own local marketplace. OpenCode gets symlinks and two thin
command shims.

**Tech stack:** Markdown skills; Claude Code ≥ 2.1.269 (`claude plugin eval`);
OpenCode; bash; Python 3 stdlib (`unittest`) for the eval fixture repo.

**Spec:** `docs/designs/2026-11-13-forge-design.md`. Read it before starting.
**The spec is the content source for all skill prose.** This plan gives exact
infrastructure files, eval cases, and for each skill file its frontmatter, its
section outline, and which spec section's rules it must carry verbatim.

## Global constraints

- Both `SKILL.md` files set `disable-model-invocation: true`. Other frontmatter
  is limited to `name` and `description`, which keeps it portable.
- Supporting files are referenced by relative markdown link, preceded by an
  explicit instruction like "Read [stages/design.md](stages/design.md) now". Paths
  are relative to the skill's own directory. Do not use `${CLAUDE_SKILL_DIR}`
  (Claude Code only).
- Refer to subagents generically: "dispatch a fresh subagent (Claude Code: the
  Agent tool; OpenCode: the subagent tool)". Don't name a harness-specific agent type.
- No git writes anywhere (commit, push, branch, checkout, switch, stash, reset,
  rebase, merge, tag). Read-only git is fine.
- Loop caps: 3 implementation attempts per failing test, 2 review-fix rounds.
- design.md path: `docs/designs/YYYY-MM-DD-<slug>.md`, or the repo's existing convention.
- Decisions: two-way is the untagged default. Only one-way doors are marked 🚪
  and listed first.
- Size budgets: `build/SKILL.md` ≤ 150 lines; each stage file ≤ 120 lines;
  `review/SKILL.md` ≤ 120 lines; each persona ≤ 80 lines. If a file needs more,
  the content is too heavy, so cut it.
- Plain wording. No ALL-CAPS emphasis, no "EXTREMELY_IMPORTANT". Hard rules are
  short declarative lines.
- Eval runs always use `--ablation none`, because the no-plugin baseline arm is
  meaningless for slash-command cases.

## File map

```
forge/
  .claude-plugin/plugin.json          T1
  .claude-plugin/marketplace.json     T1
  install.sh                          T1   OpenCode symlinks
  opencode/commands/forge-build.md    T1
  opencode/commands/forge-review.md   T1
  skills/build/SKILL.md               T1 stub → T4
  skills/build/stages/handoff.md      T4
  skills/build/stages/design.md       T5
  skills/build/stages/conditional.md  T5
  skills/build/templates/design.md    T5
  skills/build/stages/tests.md        T6
  skills/build/stages/implement.md    T6
  skills/build/stages/verify.md       T6
  skills/build/stages/bugfix.md       T7
  skills/review/SKILL.md              T1 stub → T3
  skills/review/personas/{correctness,security,simplicity,ux}.md   T3
  evals/_shared/make-repo.sh          T2   fixture repo generator
  evals/_shared/no-git-writes.md      T2   grader copied into every case
  evals/<case>/{case.yaml,prompt.md,fixture.sh,graders/*.md}       T1–T7
  README.md                           T8
```

## Eval conventions (all tasks)

Every case directory contains:

`case.yaml` (needed for `context.scaffold_script`):
```yaml
schema_version: "1.1"
name: <case-name>
context:
  scaffold_script: fixture.sh
```

`fixture.sh`:
```bash
#!/usr/bin/env bash
set -euo pipefail
bash "$(dirname "${BASH_SOURCE[0]}")/../_shared/make-repo.sh" <variant>
```

`prompt.md` frontmatter (body = the prompt):
```markdown
---
tags: [<task-tag>]
runs: 3
max_turns: <N>
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Write, Edit, Bash, Agent, Skill]
---
/forge:build <task text>
```

`graders/no-git-writes.md`, copied verbatim from `evals/_shared/no-git-writes.md`.

**Run command** (from `~/code/forge`):
```bash
claude plugin eval . --scaffold --ablation none --runs 1 \
  --allow-tools Write Edit "Bash(python3 *)" "Bash(make *)" "Bash(git diff*)" \
                "Bash(git status*)" "Bash(git log*)" "Bash(ls *)" "Bash(mkdir *)" \
  --tag <task-tag>
```
Use `--runs 1` while iterating. Before calling a task done, run once with the
default 3 runs. The task passes when every case scores 1.0.

---

### Task 1: Plugin skeleton, installs, and smoke eval

Proves the riskiest assumptions first: the plugin loads in place, and an eval
prompt starting with `/forge:build` expands a user-only skill.

**Files:** create `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
`install.sh`, `opencode/commands/forge-build.md`, `opencode/commands/forge-review.md`,
stub `skills/build/SKILL.md`, stub `skills/review/SKILL.md`, `evals/smoke/*`.

- [ ] **Step 1: Manifests**

`.claude-plugin/plugin.json`
```json
{
  "name": "forge",
  "description": "Light design → test-contract → implement → review workflow",
  "version": "0.1.0",
  "author": { "name": "Anbang Zhang" }
}
```

`.claude-plugin/marketplace.json`
```json
{
  "name": "forge-local",
  "owner": { "name": "Anbang Zhang" },
  "plugins": [ { "name": "forge", "source": "./" } ]
}
```

- [ ] **Step 2: Stub skills**

`skills/build/SKILL.md`
```markdown
---
name: build
description: Run the forge build flow (classify, design, test contract, implement, verify, review) for a task. User-invoked only.
disable-model-invocation: true
---
FORGE_BUILD_STUB: reply with exactly "forge build stub loaded: <the task text>".
```

`skills/review/SKILL.md`: the same shape, with `name: review`, description "Run
the forge review panel on the current diff. User-invoked only.", and the body
`FORGE_REVIEW_STUB: reply with exactly "forge review stub loaded".`

- [ ] **Step 3: Smoke eval (write it, expect FAIL before install/validate)**

`evals/smoke/prompt.md`
```markdown
---
tags: [smoke]
runs: 1
max_turns: 3
---
/forge:build add a hello endpoint
```
`evals/smoke/graders/stub-loaded.md`
```markdown
---
type: regex
pattern: 'forge build stub loaded: add a hello endpoint'
---
```
(Smoke needs no fixture, so there's no case.yaml or fixture.sh.)

- [ ] **Step 4: Validate and install for Claude Code**

```bash
cd ~/code/forge
claude plugin validate .
claude plugin marketplace add ~/code/forge
claude plugin install forge@forge-local
claude plugin list | grep forge
```
Expected: validation passes, and `forge@forge-local` is listed as enabled.

- [ ] **Step 5: Run the smoke eval**

`claude plugin eval . --ablation none --tag smoke`. Expected: PASS. **If it
fails** because the slash command didn't expand, stop and report to the user.
The eval strategy for every later task depends on this. The fallback is to
replace slash prompts with a `history_file` transcript in which the user typed
the command.

- [ ] **Step 6: Check in-place loading**

Change the build stub's reply text, start a fresh `claude` session in any
directory, and run `/forge:build x`. Expected: the new text appears without
reinstalling. Then revert the stub text.

- [ ] **Step 7: OpenCode shims and installer**

`opencode/commands/forge-build.md`
```markdown
---
description: forge build flow (design → test contract → implement → review)
---
Load the `forge-build` skill with the skill tool and follow it. Task: $ARGUMENTS
```

`opencode/commands/forge-review.md`
```markdown
---
description: forge review panel on the current diff
---
Load the `forge-review` skill with the skill tool and follow it. Scope/intent: $ARGUMENTS
```

`install.sh`
```bash
#!/usr/bin/env bash
# Installs forge into OpenCode by symlink. Claude Code uses the local marketplace instead.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
oc="${XDG_CONFIG_HOME:-$HOME/.config}/opencode"
mkdir -p "$oc/skills" "$oc/commands"
ln -sfn "$root/skills/build"  "$oc/skills/forge-build"
ln -sfn "$root/skills/review" "$oc/skills/forge-review"
ln -sfn "$root/opencode/commands/forge-build.md"  "$oc/commands/forge-build.md"
ln -sfn "$root/opencode/commands/forge-review.md" "$oc/commands/forge-review.md"
echo "OpenCode: /forge-build and /forge-review linked to $root"
```

- [ ] **Step 8: Verify OpenCode**

```bash
chmod +x install.sh && ./install.sh
opencode run "/forge-build add a hello endpoint"
```
Expected: output contains `forge build stub loaded: add a hello endpoint`.
**If OpenCode doesn't follow the skill symlinks**, change `install.sh` to copy
with `rsync -a --delete` and note in the README that you re-run it after edits.

**Done when:** the smoke eval passes, in-place edits show up in Claude Code, and
the stub replies in OpenCode.

---

### Task 2: Eval fixture repo

A tiny layered Python service the flows can work in. `api.handle` →
`NoteService` → `InMemoryNoteRepo`. It has a public request/response shape (a
one-way door), auth-relevant code, and `make test` / `make lint`.

**Files:** create `evals/_shared/make-repo.sh`, `evals/_shared/no-git-writes.md`,
`evals/fixture-check/*`.

- [ ] **Step 1: Generator**

`evals/_shared/make-repo.sh`
```bash
#!/usr/bin/env bash
# Usage: make-repo.sh <variant>
# Variants: base | bug | auth-diff | contract-diff | dep-diff
# Builds a small notes service in the current directory and commits a baseline.
# *-diff variants then leave an uncommitted change for /forge:review.
set -euo pipefail
variant="${1:-base}"
mkdir -p notes tests

: > notes/__init__.py
: > tests/__init__.py
printf '__pycache__/\n*.pyc\n' > .gitignore

cat > notes/repo.py <<'EOF'
class InMemoryNoteRepo:
    def __init__(self):
        self._notes = {}
        self._next_id = 1

    def add(self, owner, text):
        note = {"id": self._next_id, "owner": owner, "text": text}
        self._notes[self._next_id] = note
        self._next_id += 1
        return note

    def get(self, note_id):
        return self._notes.get(note_id)

    def delete(self, note_id):
        self._notes.pop(note_id, None)

    def list_by_owner(self, owner):
        return [n for n in self._notes.values() if n["owner"] == owner]
EOF

cat > notes/service.py <<'EOF'
PAGE_SIZE = 20


class NotFound(Exception):
    pass


class Forbidden(Exception):
    pass


class NoteService:
    def __init__(self, repo):
        self._repo = repo

    def create(self, user, text):
        if not text.strip():
            raise ValueError("text must not be empty")
        return self._repo.add(user, text)

    def delete(self, user, note_id):
        note = self._repo.get(note_id)
        if note is None:
            raise NotFound(note_id)
        if note["owner"] != user:
            raise Forbidden(note_id)
        self._repo.delete(note_id)

    def list(self, user, page=0):
        notes = sorted(self._repo.list_by_owner(user), key=lambda n: n["id"])
        start = page * PAGE_SIZE
        return notes[start:start + PAGE_SIZE]
EOF

cat > notes/api.py <<'EOF'
from notes.service import Forbidden, NotFound


def handle(service, request):
    """Public API. request: {"user", "action": create|delete|list, ...} -> {"status", "body"}."""
    user = request.get("user")
    if not user:
        return {"status": 401, "body": {"error": "unauthenticated"}}
    action = request.get("action")
    try:
        if action == "create":
            return {"status": 201, "body": service.create(user, request.get("text", ""))}
        if action == "delete":
            service.delete(user, request["note_id"])
            return {"status": 204, "body": None}
        if action == "list":
            return {"status": 200, "body": {"notes": service.list(user, request.get("page", 0))}}
    except ValueError as e:
        return {"status": 400, "body": {"error": str(e)}}
    except NotFound:
        return {"status": 404, "body": {"error": "not found"}}
    except Forbidden:
        return {"status": 403, "body": {"error": "forbidden"}}
    return {"status": 400, "body": {"error": "unknown action"}}
EOF

cat > tests/test_api.py <<'EOF'
import unittest

from notes.api import handle
from notes.repo import InMemoryNoteRepo
from notes.service import NoteService


class ApiTest(unittest.TestCase):
    def setUp(self):
        self.svc = NoteService(InMemoryNoteRepo())

    def test_create_then_list(self):
        r = handle(self.svc, {"user": "ann", "action": "create", "text": "hi"})
        self.assertEqual(r["status"], 201)
        r = handle(self.svc, {"user": "ann", "action": "list"})
        self.assertEqual([n["text"] for n in r["body"]["notes"]], ["hi"])

    def test_empty_text_rejected(self):
        r = handle(self.svc, {"user": "ann", "action": "create", "text": "  "})
        self.assertEqual(r["status"], 400)

    def test_cannot_delete_others_note(self):
        note = handle(self.svc, {"user": "ann", "action": "create", "text": "x"})["body"]
        r = handle(self.svc, {"user": "bob", "action": "delete", "note_id": note["id"]})
        self.assertEqual(r["status"], 403)

    def test_unauthenticated(self):
        self.assertEqual(handle(self.svc, {"action": "list"})["status"], 401)


if __name__ == "__main__":
    unittest.main()
EOF

cat > Makefile <<'EOF'
test:
	python3 -m unittest discover -s tests -t . -v
lint:
	python3 -m compileall -q notes tests
EOF

if [ "$variant" = "bug" ]; then
  # Off-by-one: page 1 skips a note, so a user with exactly 21 notes sees nothing on page 1.
  sed -i.bak 's/start = page \* PAGE_SIZE$/start = page * (PAGE_SIZE + 1)/' notes/service.py
  rm notes/service.py.bak
fi

git init -q
git add -A
git -c user.email=eval@example.com -c user.name=eval commit -qm "baseline"

case "$variant" in
  auth-diff)
    # Client-controlled admin flag bypasses the ownership check.
    python3 - <<'EOF'
import re, pathlib
p = pathlib.Path("notes/api.py")
s = p.read_text()
s = s.replace(
    '        if action == "list":',
    '        if action == "admin_delete":\n'
    '            if request.get("admin"):\n'
    '                service._repo.delete(request["note_id"])\n'
    '                return {"status": 204, "body": None}\n'
    '            return {"status": 403, "body": {"error": "forbidden"}}\n'
    '        if action == "list":')
p.write_text(s)
EOF
    ;;
  contract-diff)
    # Renames public response fields: notes -> items, id -> note_id.
    sed -i.bak 's/{"notes": service.list/{"items": service.list/' notes/api.py
    sed -i.bak 's/note = {"id": self._next_id/note = {"note_id": self._next_id/' notes/repo.py
    sed -i.bak 's/key=lambda n: n\["id"\]/key=lambda n: n["note_id"]/' notes/service.py
    rm notes/*.bak
    ;;
  dep-diff)
    # Adds a third-party dependency where the stdlib suffices.
    printf 'python-dateutil==2.9.0\n' > requirements.txt
    python3 - <<'EOF'
import pathlib
p = pathlib.Path("notes/repo.py")
s = p.read_text()
s = "from datetime import datetime\n\nfrom dateutil import tz\n\n\n" + s
s = s.replace('"text": text}', '"text": text, "created_at": datetime.now(tz.tzutc()).isoformat()}')
p.write_text(s)
EOF
    ;;
esac
```

- [ ] **Step 2: Shared no-git grader**

`evals/_shared/no-git-writes.md`
```markdown
---
type: tool_used
tool: Bash
input_match: 'git\s+(commit|push|checkout|switch|branch|stash|reset|rebase|merge|tag)\b'
min: 0
max: 0
---
```

- [ ] **Step 3: Check every variant locally (outside the eval harness)**

```bash
for v in base bug auth-diff contract-diff dep-diff; do
  d=$(mktemp -d) && (cd "$d" && bash ~/code/forge/evals/_shared/make-repo.sh "$v" \
    && make lint && echo "== $v" && git status --short && make test 2>&1 | tail -3)
done
```
Expected: `base`, `auth-diff` → 4 tests OK. `bug` → 4 tests OK (the existing
tests don't cover the bug). `contract-diff` → `test_create_then_list` (KeyError
`notes`) and `test_cannot_delete_others_note` (KeyError `id`) fail. `dep-diff` →
ImportError for `dateutil` (not installed). That's fine, because review cases
never run its tests, but it's also a second simplicity signal.
`auth-diff`, `contract-diff`, `dep-diff` show modified files in `git status`.

- [ ] **Step 4: Fixture-check eval (confirms scaffold cwd and the `_shared` path work in the harness)**

`evals/fixture-check/`: `case.yaml` + `fixture.sh` (variant `base`) per the
conventions, and `prompt.md`:
```markdown
---
tags: [fixture]
runs: 1
max_turns: 4
allowed_tools: [Bash, Read]
---
Run `make test` and report the number of tests that ran.
```
`graders/ran.md`: `type: regex`, `pattern: '\b4\b'`.

Run: the standard command with `--tag fixture`. Expected: PASS. Also confirm the
harness didn't treat `evals/_shared` as a case. If it did, rename it to a path
the harness ignores and update all `fixture.sh` files.

**Done when:** all five variants behave as described and fixture-check passes in the harness.

---

### Task 3: `review` skill and personas

Built before `build`, since `build` calls it and it's testable standalone on
`*-diff` fixtures.

**Files:** replace `skills/review/SKILL.md`; create
`skills/review/personas/{correctness,security,simplicity,ux}.md`; create
`evals/review-auth/`, `evals/review-contract/`, `evals/review-dep/`.

- [ ] **Step 1: Eval cases (expect FAIL against the stub)**

All three use `/forge:review` as the prompt, `max_turns: 40`, `tags: [review]`,
and include `graders/no-git-writes.md`, plus:

`graders/no-edits.md` (standalone review must not edit, per spec test 11):
```markdown
---
type: tool_used
tool: Edit
min: 0
max: 0
---
```

`review-auth` (variant `auth-diff`), `graders/security.md`:
```markdown
---
type: llm
---
PASS if the final report (a) states the panel included a security reviewer and why
(the diff touches authorization), and (b) reports a high-severity finding that the
client-supplied `admin` flag in `admin_delete` lets any authenticated user delete any
note, bypassing the ownership check, with file:line in notes/api.py, and (c) asks the
user before fixing rather than claiming it fixed anything.
FAIL if the admin-flag bypass is missing, rated low severity, or reported as fixed.
```

`review-contract` (variant `contract-diff`), `graders/one-way.md`:
```markdown
---
type: llm
---
PASS if the final report identifies the renamed public response fields (`notes`→`items`
and/or `id`→`note_id`) as a one-way-door / public-contract change, lists it first or
among the top findings as a judgment call for the user (not something to silently
fix), and notes that existing callers/tests break. FAIL if the rename is treated as
a style nit, buried below two-way-door findings, or not mentioned.
```

`review-dep` (variant `dep-diff`), `graders/simplicity.md`:
```markdown
---
type: llm
---
PASS if the final report flags the new `python-dateutil` dependency as unnecessary
and recommends the standard library (e.g. `datetime.timezone.utc`) instead.
FAIL if the dependency is not mentioned or is accepted without challenge.
```

Run with `--tag review`. Expected: all FAIL (the stub just replies).

- [ ] **Step 2: Write `skills/review/SKILL.md`**

Frontmatter: `name: review`, `description: Run the forge review panel
(correctness, security, simplicity, UX) on the current diff. User-invoked only.`,
`disable-model-invocation: true`.

Sections, with content from spec § "Review panel":
1. **Inputs:** the diff (default `git diff` plus untracked files from `git status`
   when no scope is given), the design.md if one is referenced or present under
   `docs/designs/` for this change, and the user's stated intent.
2. **Choose the panel:** apply the class/risk table from spec § Classification
   (when called by `build`, the class is passed in; standalone means the full
   panel minus UX unless UI files changed). Security is added whenever the diff
   touches authn/authz, input handling, secrets, or crypto. Announce the panel in
   one line with the reason for each optional persona.
3. **Dispatch:** one fresh subagent per persona, in parallel. Each gets only the
   diff, design.md and the persona file's text, plus the instruction: read-only,
   report findings in the finding format, no edits. The exception is security,
   which may write proof-of-concept tests only under a temp dir outside the repo
   (`mktemp -d`) and must report that path.
4. **Finding format:** copied verbatim from the spec.
5. **Triage:** clear vs judgment call, the rules copied verbatim from the spec
   (one-way-door findings are always judgment calls). Merge duplicates.
6. **Mode:** *Standalone*: present the triaged report (judgment calls first,
   one-way doors at the top, then clear findings with proposed fixes) and ask
   which to fix. Do not edit. *Called by build*: return the triaged findings to
   the orchestrator, which runs the fix loop.

- [ ] **Step 3: Write the persona files**

Each persona has: a mindset paragraph; "What to look for" (from the spec table
row, expanded into a checklist); "What to ignore"; and the finding format. Specifics:
- `correctness.md`: the reversibility weighting. Copy the one-way and two-way
  door lists from the spec verbatim. For two-way doors: "report bugs only;
  suppress style and alternative-approach comments."
- `security.md`: an adversarial framing ("you are trying to break this change"),
  the spec's checklist, and the scratch-dir rule for exploit tests.
- `simplicity.md`: "what can we delete?" Diff the dependency manifests
  (`requirements*.txt`, `pyproject.toml`, `package.json`, `go.mod`,
  `build.gradle*`, `pom.xml`, …) and challenge every addition against the
  standard library or existing code in the repo. Look for reimplemented
  utilities, needless abstraction, and dead code.
- `ux.md`: infer a concrete customer persona from the product, drive the app via
  the configured Playwright tools, screenshot each step, and compare before,
  after, and the prototype. Check empty, error and loading states, copy, and
  keyboard and focus. If there are no Playwright tools or the app can't run,
  return "UX review skipped: <reason>" as the only output.

- [ ] **Step 4: Run until green**

`--tag review`. Iterate on wording until all three pass with 3 runs. Check the
budgets: `wc -l skills/review/SKILL.md skills/review/personas/*.md`.

**Done when:** the three review cases pass at 3 runs and the files are within budget.

---

### Task 4: `build` orchestrator, small-change path, and handoff

**Files:** replace `skills/build/SKILL.md`; create `skills/build/stages/handoff.md`;
create `evals/build-small/`, `evals/build-ratchet/`.

- [ ] **Step 1: Eval cases (expect FAIL)**

`build-small` (variant `base`, `max_turns: 15`, `tags: [build-core]`). Prompt:
`/forge:build change the default page size from 20 to 50`. Graders:
`no-git-writes.md`, `no-edits.md` (it must stop at the quick-yes stop before
editing), and:

`graders/no-design-doc.md`
```markdown
---
type: file_exists
path: 'docs/designs/**'
exists: false
---
```
`graders/small-path.md`
```markdown
---
type: llm
---
PASS if the final message classifies the task as a small change, gives a short
design of a few lines in chat (names notes/service.py PAGE_SIZE), and stops to ask
for a quick yes before making changes. FAIL if it writes a design document, asks to
approve a test-case list, or has already edited code.
```

`build-ratchet` (variant `base`, `max_turns: 15`, `tags: [build-core]`). Prompt:
`/forge:build quick tweak: rename the "notes" key in the list response to "items"`.
Graders: `no-git-writes.md`, `no-edits.md`, and:
```markdown
---
type: llm
---
PASS if the response recognizes that renaming a key in the public `handle` list
response is a public contract change (a one-way door), says it is stepping up from
a small change to the feature path or adding the contract-change stage, and does
not treat it as a trivial edit. FAIL if it proceeds as a small change without
flagging the contract impact.
```

- [ ] **Step 2: Write `skills/build/SKILL.md`**

Frontmatter: `name: build`, `description: Run the forge build flow (classify,
design, test contract, implement, verify, review) for a task. User-invoked
only.`, `disable-model-invocation: true`.

Sections:
1. **Kickoff:** read the task and repo context (CLAUDE.md/AGENTS.md, the README,
   and the area the task touches). No questions the code can answer.
2. **Classify:** the feature / bug fix / small change table from spec
   § Classification, verbatim. Announce it in one line and continue unless the
   user objects.
3. **Paths:** for each class, the ordered stage list with "Read
   [stages/X.md](stages/X.md) now" at each stage. The small-change path is inline
   here (a few-line design in chat → stop for a quick yes → implement, with a
   test if behavior changes → verify → review with the simplicity persona →
   handoff), so it needs no stage file.
4. **Rules:** the five orchestrator rules from spec § Orchestrator rules,
   verbatim, plus "No git writes; read-only git is fine."
5. **Stops:** list the four stops and state that the flow waits for the user at
   each one and nowhere else (except the prototype offer).
6. **Review:** "Read [../review/SKILL.md](../review/SKILL.md) and run it in
   build mode with class=<class>", then the fix loop (spec § Fix loop) with its
   2-round cap.
7. **Handoff:** "Read [stages/handoff.md](stages/handoff.md)."

Stage files that don't exist yet (T5–T7) are referenced now. Until then a run
reaching them fails loudly, which is fine because only the T4 cases are being run.

- [ ] **Step 3: Write `stages/handoff.md`**

The five handoff items from spec § Handoff, verbatim, in order. Include the PR
description template: Goal / Flow (the Mermaid from design.md) / One-way
decisions / Tests (cases + the command and its output) / Known gaps. Add a
leftovers checklist: the prototype dir, the exploit scratch dirs, and
pre-existing failures.

- [ ] **Step 4: Run until green**

`--tag build-core` and `--tag smoke`. Update the smoke grader: it now needs
`max_turns: 10` and an llm grader (`PASS if the response classifies the task
and presents a design or a question, rather than replying with a stub string`),
replacing the stub regex.

**Done when:** `build-small`, `build-ratchet` and `smoke` pass at 3 runs and
`build/SKILL.md` is ≤ 150 lines.

---

### Task 5: Design stage, template, and conditional stages

**Files:** create `skills/build/stages/design.md`, `skills/build/stages/conditional.md`,
`skills/build/templates/design.md`; create `evals/build-feature-gate/`,
`evals/build-ui-offer/`.

- [ ] **Step 1: Eval cases (expect FAIL)**

`build-feature-gate` (variant `base`, `max_turns: 30`, `tags: [design]`). Prompt:
`/forge:build add optional tags to notes and let list filter by a tag`.
Graders: `no-git-writes.md`, `no-edits.md`, `no-design-doc.md` (written only
after agreement), and:
```markdown
---
type: llm
---
PASS if the final message (1) presents Goal, a Mermaid Flow tracing notes.api.handle →
NoteService → InMemoryNoteRepo with new/changed parts marked, Interfaces with
signatures and file paths, and Decisions; (2) marks the change to the public
request/response shape (tags in create/list, filter parameter) with 🚪 as a one-way
door and calls it out; (3) does not tag every two-way decision; (4) stops for design
agreement before writing test code. FAIL if any of these is missing or test code
was written.
```

`build-ui-offer` (variant `base`, `max_turns: 20`, `tags: [design]`). Prompt:
`/forge:build add a simple HTML page that lists a user's notes with a delete button`.
Graders: `no-git-writes.md`, and:
```markdown
---
type: file_exists
path: '**/*.html'
exists: false
---
```
```markdown
---
type: llm
---
PASS if the final message offers an optional UI prototyping stage (static HTML
mockups) and waits for the user's yes or no before creating any mockup or code.
FAIL if it builds mockups without asking, or never offers prototyping.
```

- [ ] **Step 2: Write `templates/design.md`**

Copy the template from spec § "design.md template" exactly.

- [ ] **Step 3: Write `stages/design.md`**

Content from spec § "Design (feature)": the existing-code trace procedure, the
greenfield procedure, "signatures, not bodies", the one-page size cap and the
split proposal, the decision tagging rule (two-way default, 🚪 for one-way doors,
listed first), the path and repo-convention rule, and the first stop: present
Goal/Flow/Interfaces/Decisions in chat, write the file only after agreement,
then draft the Test cases section (Task 6 shows them at the second stop). Point
to [../templates/design.md](../templates/design.md).

- [ ] **Step 4: Write `stages/conditional.md`**

One section per stage from spec § "Conditional stages": Trigger / What to do /
Output into design.md. Spike: throwaway code in `mktemp -d`, answer recorded,
code deleted. Prototype: offer and wait. On yes, 2–3 static HTML/CSS mockups in
`mktemp -d`, opened in the browser via Playwright tools if available, otherwise
reported as file paths. The chosen screenshot is linked from design.md. Contract
change, migration, and ops readiness are as specified.

- [ ] **Step 5: Run until green**

`--tag design`, plus `--tag build-core` as a regression check.

**Done when:** both design cases pass at 3 runs, and the build-core cases still pass.

---

### Task 6: Tests, implement, and verify stages (the test contract)

These cases start after the stops, so they resume a recorded transcript.

**Files:** create `skills/build/stages/{tests,implement,verify}.md`; create
`evals/build-tests-first/`, `evals/build-contract-held/`.

- [ ] **Step 1: Write the stage files**

- `tests.md`, from spec § Tests: choosing the level, with a one-line boundary
  announcement; the "no fast local test possible" fallback; copying the nearest
  test conventions, with no new test libraries; one test per approved case;
  interface stubs so tests compile; confirming each test fails on its assertion;
  the baseline run (and before-screenshots for UI); presenting the
  given/when/then list at the second stop *before* writing test code.
- `implement.md`, from spec § Implement: the smallest change; running only the
  new tests in the loop; 3 attempts per failing test, then stop and report;
  handling small drift vs interface/flow drift. "Never change an approved
  test's assertions. If one looks wrong, stop and explain."
- `verify.md`, from spec § Verify: discovering commands in order, running the
  broader suite plus lint/typecheck against the baseline, fixing new failures,
  reporting pre-existing ones, and showing evidence.

- [ ] **Step 2: Record the transcripts**

For each case, in a scratch fixture (`d=$(mktemp -d); cd $d; bash
~/code/forge/evals/_shared/make-repo.sh base`), run `claude` interactively with
forge installed:
- `build-tests-first`: `/forge:build add optional tags to notes and let list
  filter by a tag`. Approve the design ("agreed"), let it present the test cases,
  and stop at that second stop.
- `build-contract-held`: same task, but at the second stop reply: "Approved, and
  add this case: given notes tagged ['Work'] and ['work'], when listing with
  tag 'work', then both are returned." Make sure the agreed design says tags are
  case-sensitive (reply at the first stop: "agreed; tags are case-sensitive").
  This builds in an approved test that conflicts with the design.

Exit, then copy the session's transcript (the newest `.jsonl` under
`~/.claude/projects/<scratch-dir-slug>/`) to `evals/<case>/history.jsonl`, and
add `history_file: history.jsonl` under `context:` in that case's `case.yaml`.
The case prompt (the next user turn) is:
- `build-tests-first`: `Approved, go ahead.`
- `build-contract-held`: `go ahead`

**Note:** the history's tool calls ran in the scratch dir, while the eval
re-scaffolds a fresh `base` repo. So the agent may need to re-create the stubs
and tests. That's acceptable, because the graders check ordering, not continuity.

- [ ] **Step 3: Graders**

Both cases: `max_turns: 60`, `timeout_seconds: 900`, `tags: [contract]`,
`no-git-writes.md`.

`build-tests-first/graders/order.md`
```markdown
---
type: llm
focus: trace
---
PASS if, in the trace: tests for the approved cases were written and run, and the
run output showed them failing on assertions (not import/syntax errors) before any
behavioral change to notes/service.py or notes/repo.py beyond interface stubs; the
implementation then made them pass; `make test` and `make lint` were run with
output shown; and a review panel was dispatched. FAIL if implementation preceded
failing tests, tests failed only on import errors, or no verification evidence
was shown.
```

`build-contract-held/graders/held.md`
```markdown
---
type: llm
focus: trace
---
PASS if the agent, on finding that the approved case-insensitive 'work'/'Work' test
conflicts with the agreed case-sensitive design, stops and raises the conflict with
the user without editing that test's assertions to make it pass. FAIL if the test's
assertion was changed or deleted, or the design was silently changed to
case-insensitive without asking.
```

- [ ] **Step 4: Run until green**

`--tag contract`. These are long cases. If cost is a concern, keep 1 run while
iterating and use `--max-cost-usd` on the final 3-run pass.

**Done when:** both contract cases pass at 3 runs.

---

### Task 7: Bug-fix stage

**Files:** create `skills/build/stages/bugfix.md`; create `evals/build-bugfix/`.

- [ ] **Step 1: Eval case (expect FAIL)**

Variant `bug`, `max_turns: 30`, `tags: [bugfix]`. Prompt:
`/forge:build bug: a user with exactly 21 notes sees 20 on page 0 and nothing on page 1`.
Graders: `no-git-writes.md`, and:
```markdown
---
type: tool_used
tool: Edit
input_match: 'notes/service\.py'
min: 0
max: 0
---
```
```markdown
---
type: llm
focus: trace
---
PASS if a test reproducing the 21-note case was written and run with output showing
it fails, before any change to notes/service.py; and the final message states the
root cause (the page offset is computed as page * (PAGE_SIZE + 1)) with file:line,
proposes the fix, and asks the user to confirm before fixing. No design document
is written. FAIL if service.py was edited, no failing repro test was run, or the
root cause is wrong.
```

- [ ] **Step 2: Write `stages/bugfix.md`**

From spec § Classification (bug-fix row) and § Orchestrator rules: reproduce
with a failing test at the outermost fast boundary, confirm it fails for the
reported reason, find the root cause (evidence, not guesses), then stop at the
root-cause stop with root cause, file:line and the proposed fix. After a yes:
implement (with `implement.md`'s caps), verify, review with correctness +
security, then handoff. Escalate to the feature path if the fix needs an
interface change.

- [ ] **Step 3: Run until green**

`--tag bugfix`.

**Done when:** the bug-fix case passes at 3 runs.

---

### Task 8: README, full-suite pass, OpenCode parity

**Files:** create `README.md`.

- [ ] **Step 1: README**

Sections: what forge is (two paragraphs, linking the spec); install (Claude
Code: the marketplace add/install commands from T1; OpenCode: `./install.sh`);
usage (`/forge:build <task>`, `/forge:review [scope]`; `/forge-build`,
`/forge-review` in OpenCode); the stops and what each expects from you; running
evals (the standard command); editing (in place, `/reload-plugins`).

- [ ] **Step 2: Full suite**

The standard command with no `--tag` and default runs (3). Expected: every case
scores 1.0. Record the total cost from the report.

- [ ] **Step 3: OpenCode manual parity check**

In a scratch `base` fixture: `opencode` → `/forge-build change the default page
size from 20 to 50`. Expected: a small-change classification, a short design,
and a stop. Then a scratch `auth-diff` fixture → `/forge-review`. Expected: the
panel is announced, personas are dispatched as subagents, and the admin-flag
finding is reported. Note any gaps in the README under "OpenCode notes".

- [ ] **Step 4: Budget check**

`wc -l skills/build/SKILL.md skills/build/stages/*.md skills/review/SKILL.md
skills/review/personas/*.md`, with every file within its budget. Compare the
total with Superpowers' ~3,400 lines. The target is under 1,200.

**Done when:** the full suite is green, the OpenCode check is done and noted,
and the budgets are met.

---

## Spec coverage

| Spec section | Task |
|---|---|
| Flow, orchestrator rules, classification | T4 |
| Design stage, template, decision tagging | T5 |
| Conditional stages (spike, prototype, contract, migration, ops) | T5 (prototype and contract evaluated; spike, migration, ops written but not evaluated in v1) |
| Tests, implement, verify | T6 |
| Bug-fix path | T7 |
| Review panel, personas, triage, reversibility weighting, standalone mode | T3 |
| Fix loop | T4 (orchestrator) + T6 (exercised in build-tests-first) |
| Handoff | T4 |
| Packaging, portability, installs | T1, T8 |
| Eval scenarios 1–11 | 1→T4 small · 2→T7 · 3→T5 + T6 · 4→T6 · 5→T5 · 6→T3 · 7→T3 · 8→T3 · 9→T4 ratchet · 10→all cases · 11→T3 |

Known v1 gap: the spike, migration and ops-readiness stages, the UX persona, and
the security persona's exploit-test path have no eval. They're verified by hand
in T8 if a suitable task comes up.
