# Conditional stages

Run only the stages whose trigger fires, and say which ones fired so the user
can skip any of them. Each stage's output gets its own section in design.md.

A stage firing never changes the task's class. A task steps up to the feature
path only when its change alters a public contract (Rule 3) — not because a
stage fired.

## Spike

**Trigger:** the design depends on an unknown — library or API behavior,
performance.

**What to do:** write a throwaway probe in a `mktemp -d` directory, run it, and
record the answer it gives. The probe never enters the repo; delete the
directory afterwards.

**Output into design.md:** a Spike section with the question, the answer, and
the evidence for it.

## UI prototype

**Trigger:** the task involves UI or UX.

**Offer:** the prototype stage is optional. Offer it in one message — static
HTML mockups of the screen — and wait for the user's yes or no. Never build
mockups unasked.

**On yes:** build 2–3 static HTML/CSS mockups in a `mktemp -d` directory when
the layout is open (one mockup when it is settled). Open them in the browser
with the configured Playwright tools and screenshot them; if no Playwright
tools are configured, report the file paths instead. Ask which mockup to keep,
keep its screenshot, and delete the rest.

**Output into design.md:** a UI prototype section linking the chosen screenshot.

## Contract change

**Trigger:** the task alters a contract others consume — a public request or
response shape, a schema, an event, or an interface others call. Changing
behavior inside an unchanged shape (a default, a limit, a message) does not
fire this stage.

**What to do:** list the consumers (callers, clients, tests, external users),
analyze compatibility with each, and choose a versioning or migration approach.

**Output into design.md:** a Contract change section with the consumer list,
the compatibility analysis, and the versioning or migration approach.

## Data migration

**Trigger:** persisted data changes shape.

**What to do:** write a migration plan with a rollback, and plan a test against
old-shape data.

**Output into design.md:** a Data migration section with the plan, the
rollback, and the test.

## Ops readiness

**Trigger:** the task adds new endpoints or background jobs.

**What to do:** decide logging, metrics, feature flags, and failure modes for
the new surface.

**Output into design.md:** an Ops readiness section covering logging, metrics,
feature flags, and failure modes.
