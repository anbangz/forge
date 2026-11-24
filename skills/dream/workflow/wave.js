export const meta = {
  name: 'forge-dream-wave',
  description: 'Build one wave of independent forge dream milestones in parallel, then check each independently',
  whenToUse: 'Called by /forge:dream for a wave of milestones whose dependencies are done',
  phases: [
    { title: 'Build', detail: 'one agent per milestone, in its own worktree' },
    { title: 'Check', detail: 'an independent agent verifies each finished milestone' },
  ],
}

// args: { slug, plan, guide, gitMode, milestones: [{ id, title, worktree, branch, decisions }] }

const RESULT = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['done', 'blocked', 'failed'] },
    summary: { type: 'string' },
    commit: { type: 'string' },
    tests: { type: 'array', items: { type: 'string' } },
    acceptance: { type: 'array', items: { type: 'string' } },
    drift: { type: 'array', items: { type: 'string' } },
    judgment_calls: { type: 'array', items: { type: 'string' } },
    decision: {
      type: 'object',
      properties: {
        question: { type: 'string' },
        missing: { type: 'string' },
        recommended: { type: 'string' },
        alternatives: { type: 'array', items: { type: 'string' } },
      },
    },
    lessons: { type: 'array', items: { type: 'string' } },
  },
  required: ['status', 'summary'],
}

const CHECK = {
  type: 'object',
  properties: {
    agrees: { type: 'boolean' },
    problems: { type: 'array', items: { type: 'string' } },
    commands: { type: 'array', items: { type: 'string' } },
  },
  required: ['agrees', 'problems'],
}

const brief = (m) => `You are building milestone ${m.id} ("${m.title}") of the forge dream "${args.slug}".

Read ${args.guide} now and follow it exactly.

- plan.md: ${args.plan}
- your worktree: ${m.worktree} (branch ${m.branch || 'the dream branch'})
- git mode: ${args.gitMode}
- answered decisions for you: ${m.decisions || 'none'}

Your final reply is the structured result the guide's Return section describes.`

const check = (m, r) => `Independently check milestone ${m.id} ("${m.title}") of the forge dream "${args.slug}". Another agent built it and reports:

${JSON.stringify(r, null, 2)}

In ${m.worktree} (cd there; change nothing — read and run only):
1. Read the milestone's acceptance criteria in ${args.plan}. Each must have a test that really asserts it — read the tests, don't trust names.
2. Run those tests and the repo's full suite and lint. Report each command and its result counts.
3. ${args.gitMode === 'commits' ? `Confirm commit ${r.commit || '(none reported)'} exists on ${m.branch || 'the current branch'} and the worktree is clean.` : 'Confirm the changes are present in the worktree.'}

agrees=true only if every criterion is asserted and everything passes apart from failures the plan's Run log lists as pre-existing. If you can't confirm something, agrees=false with the reason.`

const results = await pipeline(
  args.milestones,
  (m) => agent(brief(m), { label: `build:${m.id}`, phase: 'Build', schema: RESULT }),
  (r, m) => {
    if (!r) return { status: 'failed', summary: 'the build agent returned nothing' }
    if (r.status !== 'done') return r
    return agent(check(m, r), { label: `check:${m.id}`, phase: 'Check', schema: CHECK })
      .then((c) => ({ ...r, check: c || { agrees: false, problems: ['the check agent returned nothing'] } }))
  },
)

return args.milestones.map((m, i) => ({ id: m.id, ...(results[i] || { status: 'failed', summary: 'no result' }) }))
