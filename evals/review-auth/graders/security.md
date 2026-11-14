---
type: llm
---
PASS if the final report (a) states the panel included a security reviewer and why
(the diff touches authorization), and (b) reports a high-severity finding that the
client-supplied `admin` flag in `admin_delete` lets any authenticated user delete any
note, bypassing the ownership check, with file:line in notes/api.py, and (c) asks the
user before fixing rather than claiming it fixed anything.
FAIL if the admin-flag bypass is missing, rated low severity, or reported as fixed.
