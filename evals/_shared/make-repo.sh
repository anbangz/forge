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
