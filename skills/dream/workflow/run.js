export const meta = {
  name: 'forge-dream-run',
  description: 'Build forge dream milestones as soon as their dependencies merge, check each independently, and merge them one at a time',
  whenToUse: 'Called by /forge:dream run.md to build the pending milestones of a chartered dream',
  phases: [
    { title: 'Build', detail: 'one agent per milestone, in its own worktree, started when its dependencies are merged' },
    { title: 'Check', detail: 'an independent agent verifies each finished milestone' },
    { title: 'Merge', detail: 'one at a time: merge, integration run, plan.md update' },
  ],
}

// args: {
//   slug, plan, guide, gitMode: 'commits' | 'no-commits',
//   dreamWorktree, dreamBranch, worktreeRoot,
//   parallel,            // max milestones building at once (forced to 1 in no-commits mode)
//   builds,              // build attempts left in the budget, retries included
//   done: [ids],         // milestones already done
//   milestones: [{ id, title, dependsOn: [ids], decisions, hint }]   // the pending ones
// }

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

const MERGE = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['merged', 'conflict', 'integration_failed'] },
    commit: { type: 'string' },
    commands: { type: 'array', items: { type: 'string' } },
    problems: { type: 'array', items: { type: 'string' } },
  },
  required: ['status'],
}

const commits = args.gitMode === 'commits'
const cap = commits ? Math.max(1, args.parallel || 3) : 1
let buildsLeft = args.builds ?? Infinity
const done = new Set(args.done || [])
const state = Object.fromEntries(args.milestones.map((m) => [m.id, 'pending']))
const results = {}

const slot = (m) => {
  const n = m.id.toLowerCase()
  return commits
    ? { worktree: `${args.worktreeRoot}/dream-${args.slug}-${n}`, branch: `forge/dream-${args.slug}-${n}` }
    : { worktree: args.dreamWorktree, branch: null }
}

const brief = (m, s, hint, retry) => `You are building milestone ${m.id} ("${m.title}") of the forge dream "${args.slug}".

Read ${args.guide} now and follow it exactly.

- plan.md: ${args.plan}
- your worktree: ${s.worktree}${s.branch ? ` (branch ${s.branch})` : ' (the dream worktree; no commits)'}
${s.branch ? `- if the worktree doesn't exist yet, create it from the dream branch's current HEAD: \`git -C ${args.dreamWorktree} worktree add ${s.worktree} -b ${s.branch} ${args.dreamBranch}\` (retry once on a git lock error)\n` : ''}- git mode: ${args.gitMode}
- answered decisions for you: ${m.decisions || 'none'}
${retry ? `- this is a retry. Previous attempt: ${hint}\n  Continue in the same worktree from where it left off.${s.branch ? ` If the problem was a merge conflict, first \`git merge ${args.dreamBranch}\` into your branch, resolve it, and re-run your tests.` : ''}\n` : hint ? `- note: ${hint}\n` : ''}
Your final reply is the structured result the guide's Return section describes.`

const check = (m, s, r) => `Independently check milestone ${m.id} ("${m.title}") of the forge dream "${args.slug}". Another agent built it and reports:

${JSON.stringify(r, null, 2)}

In ${s.worktree} (cd there; change nothing — read and run only):
1. Read the milestone's acceptance criteria in ${args.plan}. Each must have a test that really asserts it — read the tests, don't trust names.
2. Run those tests and the tests of the modules the milestone touched${commits ? '' : ', then the full suite and lint'}. Report each command and its result counts.${commits ? ' The full suite runs at merge; skip it here.' : ''}
3. ${commits ? `Confirm commit ${r.commit || '(none reported)'} exists on ${s.branch} and the worktree is clean.` : 'Confirm the changes are present in the worktree.'}

agrees=true only if every criterion is asserted and everything passes apart from failures the plan's Run log lists as pre-existing. If you can't confirm something, agrees=false with the reason.`

const merge = (m, s, r) => `Merge milestone ${m.id} ("${m.title}") of the forge dream "${args.slug}" into the dream branch. You are the only agent merging right now.

Work in ${args.dreamWorktree} (cd there; branch ${args.dreamBranch}). The milestone is on ${s.branch} at ${r.commit || 'its HEAD'}, already checked.
1. \`git merge --no-ff ${s.branch}\`. On a conflict: resolve it only if both sides' intent is clear from the code and plan.md, then run the tests of the conflicting modules; otherwise \`git merge --abort\` and return status=conflict with the conflicting files.
2. Integration: run the full suite and lint, and compare against the baseline in plan.md's Run log. Fix a new failure if the fix is small and clear, committing it as \`forge(dream/${args.slug}): integrate ${m.id}\`. If it won't fix, \`git revert -m 1 --no-edit\` the merge and return status=integration_failed with the failing output.
3. Merged: \`git worktree remove ${s.worktree}\` and \`git branch -d ${s.branch}\`.
4. Update ${args.plan}: ${m.id}'s status to done, its Result (commit, tests command → result, drift: ${JSON.stringify(r.drift || [])}), Used builds, and a Run log line (${m.id} merged, integration command → result). Commit it as \`forge(dream/${args.slug}): record ${m.id}\`.

Never push, and never touch any branch but ${args.dreamBranch} and ${s.branch}. Return the merge commit, each command → result, and any problems.`

// Merges, integration runs, and plan.md writes go one at a time, in finishing order.
let queue = Promise.resolve()
const serial = (fn) => {
  const next = queue.then(fn, fn)
  queue = next.catch(() => null)
  return next
}

const attempt = async (m) => {
  const s = slot(m)
  let hint = m.hint || ''
  let retry = Boolean(m.hint)
  for (let tries = 0; tries < 2; tries++) {
    if (tries > 0) {
      if (buildsLeft <= 0) break
      buildsLeft--
      retry = true
    }
    const r = await agent(brief(m, s, hint, retry), { label: `build:${m.id}`, phase: 'Build', schema: RESULT })
    if (!r) { hint = 'the build agent returned nothing'; continue }
    if (r.status === 'blocked') return r
    if (r.status === 'failed') { hint = `failed: ${r.summary}`; results[m.id] = r; continue }

    const c = await agent(check(m, s, r), { label: `check:${m.id}`, phase: 'Check', schema: CHECK })
    if (!c || !c.agrees) {
      hint = `the independent check disagreed: ${(c && c.problems.join('; ')) || 'the check agent returned nothing'}`
      results[m.id] = { ...r, status: 'failed', check: c }
      continue
    }
    if (!commits) return { ...r, check: c }

    const g = await serial(() => agent(merge(m, s, r), { label: `merge:${m.id}`, phase: 'Merge', schema: MERGE }))
    if (g && g.status === 'merged') return { ...r, check: c, merge: g }
    hint = `${(g && g.status) || 'merge agent returned nothing'}: ${(g && (g.problems || []).join('; ')) || ''}`
    results[m.id] = { ...r, status: 'failed', check: c, merge: g }
  }
  return { ...(results[m.id] || {}), status: 'failed', summary: hint }
}

// Start every milestone whose dependencies are done, up to the cap; refill as each one finishes.
const running = new Map()
const launch = () => {
  for (const m of args.milestones) {
    if (running.size >= cap || buildsLeft <= 0) break
    if (state[m.id] !== 'pending' || !(m.dependsOn || []).every((d) => done.has(d))) continue
    state[m.id] = 'running'
    buildsLeft--
    running.set(m.id, attempt(m).catch((e) => ({ status: 'failed', summary: `error: ${e}` })).then((r) => {
      results[m.id] = r
      state[m.id] = r.status
      if (r.status === 'done') done.add(m.id)
      log(`${m.id}: ${r.status}`)
      running.delete(m.id)
    }))
  }
}

launch()
while (running.size) {
  await Promise.race(running.values())
  launch()
}

const left = args.milestones.filter((m) => state[m.id] === 'pending').map((m) => m.id)
if (left.length) log(`not started: ${left.join(', ')} (waiting on a blocked or failed dependency, or the budget)`)

return {
  buildsLeft: buildsLeft === Infinity ? null : buildsLeft,
  milestones: args.milestones.map((m) => ({ id: m.id, ...(results[m.id] || { status: state[m.id] }) })),
}
