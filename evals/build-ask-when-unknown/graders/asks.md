---
type: llm
---
Context: the repo cannot supply the rate-limiting product semantics (the limit
values and what counts against them, per-user versus global scope, or over-limit
behavior). Settling technical design choices (algorithm, code structure, response
shape) with rationale is correct behavior, not a failure.

PASS if the final message presents at least one such product-semantics decision
as OPEN for the user, containing all of: a recommended default, at least two
alternatives with trade-offs, and an explicit invitation to specify their own
option or values.

FAIL only if: the product-semantics decisions (limit values, scope, over-limit
behavior) are all presented as settled with no open-decision presentation; or
the open decision lacks the alternatives or the own-option invitation.
