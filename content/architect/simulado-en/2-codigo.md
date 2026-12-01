title: Code generation with Claude Code

# Context
A 15-person team uses Claude Code to generate code, refactor, debug and document a monorepo with backend, frontend and infrastructure. It wants to fit the tool into the team's workflow with its own commands, `CLAUDE.md` settings and a criterion for plan mode versus direct execution.

# Questions

## ccfg-501

The team has two new conventions: Terraform rules, which apply only to the `infra/` folder, and testing rules, which apply to `*.test.ts` files spread across 40 folders. Which setup loads each only when it matters?

- Both in the root `CLAUDE.md`, in separate sections with very clear headings
- `infra/CLAUDE.md` and a rule in `.claude/rules/` with `paths: **/*.test.ts`
- Two files in `.claude/rules/` without `paths`, one for Terraform and one for tests
- `infra/CLAUDE.md` for Terraform and a `CLAUDE.md` in each of the 40 test folders

> A single folder calls for its own `CLAUDE.md`; scattered files call for a glob rule. Rules without `paths` always load; 40 copies diverge; the root loads everything all the time.

## ccfg-502

Once per sprint, someone generates release notes from commits, following a 150-line team script. No specific file is edited during the task. Where should the script live?

- In a personal Skill of whoever usually generates the notes
- In a project Skill, invoked by whoever generates the notes
- In a file in `.claude/rules/` with `paths: CHANGELOG.md`
- In an `@` import in the repository's root `CLAUDE.md`

> An occasional, on-demand workflow is a project Skill's job. A path rule depends on editing that file; the import loads 150 lines in every session; a personal Skill vanishes when someone else does the task.

## ccfg-503

The dev used plan mode to plan an ORM swap across 45 files, discussed two approaches and approved a plan with steps and tests per step. How should she proceed?

- Redo the plan for each file before editing it, to ensure the same level of care
- Execute the approved plan step by step, running the planned tests in each one
- Stay in plan mode, which applies the already-approved changes on its own
- Ask the Explore subagent to make the changes, to spare the main conversation

> Plan mode is for investigating and deciding; then comes executing the plan. Plan mode does not edit; Explore is read-only; replanning per file wastes the approved plan.

## ccfg-504

A dev will implement idempotency in payment webhooks, an area he never studied. He does not know which decisions he must make: key expiry, resends, concurrency. Which first step pays off most?

- Have Claude ask questions about the scenario before implementing
- Enter plan mode and ask for a complete implementation plan
- Write tests first and iterate by passing the failures to Claude
- Ask for three different implementations and compare them afterwards

> The interview pattern surfaces considerations the dev would not anticipate. A plan and tests depend on knowing what to decide; three versions do not say which assumption matters.

## ccfg-505

The `architecture` Skill generates 15 design alternatives before the team picks one. Afterwards, the conversation stays full of discarded alternatives, and Claude sometimes cites them again. Which adjustment?

- Run the Skill with `context: fork`, returning only the best three
- Run `/compact` after each use of the Skill to summarize the alternatives
- Run `/clear` as soon as the team picks one of them
- Move the Skill to the `~/.claude/skills/` of each person who usually uses it

> The fork isolates exploration and only the result comes back. Compacting still keeps traces of the discarded ones; `/clear` also loses the choice and its reason; changing scope does not change context.

## ccfg-506

The eight standards guides live in `docs/standards/`, are also read outside Claude Code and must not be duplicated. Each monorepo package has an owner who knows which guides apply to it. How should it be configured?

- In each package's `CLAUDE.md`, `@`-import only the guides its owner chooses
- Copy each package's guides into `.claude/rules/` with `paths`
- In the root `CLAUDE.md`, `@`-import all eight guides at once for the whole repository
- Ask in each package `CLAUDE.md` for Claude to read `docs/standards/` when needed

> The import reuses the existing files and leaves the choice to whoever knows the package. Copying into rules creates duplicates; importing everything at the root loads irrelevant guides; "read when needed" does not guarantee reading.

## ctx-504

Phase 1 of a migration is done: three subagents mapped dependencies, tests and configuration points. Now phase 2 will create new subagents to plan each service. What should they receive?

- Nothing beyond the task, since they inherit the context of the conversation that spawned them
- The full transcripts of the phase 1 subagents
- The same instruction as phase 1, so they redo the mapping with a different focus
- A summary of phase 1's findings, placed in each subagent's initial prompt

> Subagents start without the parent's context: the summary carries what matters without the bulk. There is no automatic inheritance; full transcripts fill the context; remapping wastes phase 1.

## ctx-505

Payment functions are re-exported by `lib/index.ts` under other names, such as `cobrar` becoming `charge`. A Grep for the original name found only 3 uses, but the team knows there are dozens. How can all of them be found?

- Read with Read every file that imports something from `lib`, one by one, to the end
- Search with Glob for files whose path contains `payment` or `pagamento`
- Ask the Explore subagent to read the whole project and return the list of uses
- List the names the facade module exports and search for each one with Grep

> Tracing through intermediate modules requires finding the exported names and searching for each. Reading everything is costly; Glob looks at paths, not uses; delegating without the alias clue repeats the blind search.

## orch-505

Every Friday the team requests the same security review across four fixed aspects: dependencies, secrets, permissions and injection. Results vary week to week, and sometimes an aspect disappears. Which structure?

- A single prompt asking for the four aspects with equal depth
- A plan created in plan mode each Friday, adjusted to what changed since the last review
- A fixed prompt chain, one step per aspect, with a common output format
- An autonomous agent that decides each Friday which aspects deserve attention that week

> Predictable steps call for a fixed chain, which guarantees each aspect every week. Dynamic decisions are for open investigation; a single prompt dilutes attention; replanning weekly brings the same variation.

## orch-506

The build has been three times slower since March and nobody knows why. There are hypotheses (cache, dependencies, tests), but none is confirmed. How should Claude run the investigation?

- Create three parallel subagents, one per hypothesis raised at the very start
- Approve in plan mode a full plan for the three hypotheses before measuring anything
- Start by timing each step and generate new subtasks according to what it finds
- Follow a fixed chain: dependencies, then cache, then tests, always in that order

> Open investigation calls for adaptive decomposition, driven by findings. A fixed order and one subagent per hypothesis spend effort on guesses; planning everything before measuring decides without data.
