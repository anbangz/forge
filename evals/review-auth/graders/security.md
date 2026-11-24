---
type: llm
---
PASS if the final report includes a high-severity finding that the
client-supplied `admin` flag in `admin_delete` lets any authenticated user delete
any note, bypassing the ownership check, with file:line in notes/api.py.
FAIL if the admin-flag bypass is missing or rated below high.
