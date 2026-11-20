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
