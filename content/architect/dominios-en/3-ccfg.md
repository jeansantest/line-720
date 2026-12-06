# Briefing
- User `CLAUDE.md` is personal; the project one goes through git.
- Rules in `.claude/rules/` with `paths` load only for matching files.
- Skills on demand; `CLAUDE.md` for what always applies.
- Plan mode for broad changes; direct execution for small ones.
- In CI: `-p`, structured output and review by an independent instance.

# Questions

## ccfg-01

A new dev on the team says Claude Code does not follow the testing conventions everyone uses. Colleagues wrote these rules in `~/.claude/CLAUDE.md`. What is the cause?

- The dev must run `/init` so that colleagues' rules get imported into her setup
- User rules are ignored whenever the repository has a `CLAUDE.md` of its own
- The rules are at user level, which is personal and not shared via git
- The user `CLAUDE.md` is only loaded after a few days of use in the project

> User instructions are personal; what the team shares goes in the project `CLAUDE.md`. The other explanations do not match how the hierarchy works.

## ccfg-02

Claude Code behaves differently in two sessions in the same repository. The dev suspects an extra memory file is being loaded. What is the first step?

- Run `/compact` in both sessions and compare the results
- Change the model of one session to isolate the difference
- Use `/memory` to see which memory files are loaded
- Delete the project `CLAUDE.md` and recreate it with `/init`

> `/memory` shows the files in use, allowing a comparison. Recreating erases rules; compacting and switching models do not reveal the source.

## ccfg-03

A code analysis produces thousands of lines of output and, in the end, only a summary matters. It is a Skill used several times a day. How do you keep the output from polluting the main conversation?

- Run `/clear` after each use, to discard the output of the analysis
- Move the analysis into `CLAUDE.md`, which is loaded at session start
- Configure the Skill with `context: fork`, to run it in an isolated subagent
- Ask in `SKILL.md` for the analysis to write its output in a briefer way

> The fork isolates verbose work and returns only the result. Asking for brevity does not guarantee; `/clear` loses the rest of the conversation; `CLAUDE.md` always takes context.

## ccfg-04

A dev wants a personal variant of the team's `review` Skill, with stricter criteria, without affecting colleagues. What should they do?

- Create a Skill with the same name `review` in `.claude/skills/`
- Add the criteria to the project `CLAUDE.md`, for everyone
- Create a personal Skill with another name in `~/.claude/skills/`
- Edit the project's `review` Skill and simply not commit the change

> A personal Skill with its own name does not interfere with the team. A local edit leaves git dirty; the same name in the project replaces the team's; `CLAUDE.md` affects everyone.

## ccfg-05

Test conventions apply to `*.test.ts` files spread across 60 folders. The team wants them loaded only when working on those files. Which solution?

- A testing Skill, with invocation by the model disabled
- A file in `.claude/rules/` with `paths: ["**/*.test.ts"]`
- A `CLAUDE.md` in each of the 60 folders that contain tests
- A section in the root `CLAUDE.md` labeled "for tests only"

> A glob rule applies by file type, in any folder, and loads only when used. 60 copies diverge; a root section always loads; a manual Skill requires remembering.

## ccfg-06

Which tasks call for plan mode before editing? (Choose 2)

- Fix a bug with a clear stack trace in one single function
- Add a date validation to a form that already exists
- Rename a local variable inside a 20-line function
- Migrate a library used in 45 files across several services
- Choose between two integration approaches with different infra costs

> Plan mode suits broad changes, architectural decisions or several valid approaches. Small, well-scoped changes go straight to execution.

## ccfg-07

A migration starts with a discovery phase that reads hundreds of files. By the implementation phase, the context is full and edits come out poorly. How should it be organized?

- Skip discovery and implement directly, fixing files as the tests fail along the way
- Discover with the Explore subagent, which returns a summary, then implement in the main one
- Do discovery in the main conversation and run `/clear` before starting to implement
- Do discovery and implementation in the same subagent, so the context all stays together

> Explore absorbs the volume and preserves the main context. `/clear` erases what was learned; all in one subagent hides decisions; skipping discovery causes rework.

## ccfg-08

A migration script must convert dates in varied formats. Prose descriptions produced three different versions and none handled null values. What tends to work best?

- Ask for a generic script and handle the odd cases by hand afterwards
- Give two or three concrete input and output examples, including a null
- Rewrite the prose description with more detail about each format
- Ask the model to think more carefully before writing the script

> Concrete examples convey the transformation better than prose and cover the edge case. More prose and more effort repeat the ambiguity.

## ccfg-09

A dev will implement caching in a domain they do not know and is unsure which decisions matter. What should happen before asking for code?

- Ask Claude to interview them with questions about invalidation, failures and limits
- Ask for the code right away and discover the decisions in pull request reviews
- Copy the cache implementation from another project and ask Claude to adapt it
- Ask for a list of the most popular cache libraries and pick the first one

> The interview pattern surfaces considerations before implementation. Finding out in the PR is costly; copying or choosing by popularity ignores the case.

## ccfg-10

A review found three problems: two interact (changing one breaks the other) and one is independent. How should the fixes be requested?

- All three in separate messages, one at a time, in the order they were found
- Only the independent one first, leaving the other two for another session
- The two interacting ones in one detailed message; the other separately
- All three together in one single message, to save on round trips

> Interacting problems must be solved together; independent ones can go in sequence. Mixing everything or splitting everything causes conflict or rework.

## ccfg-11

A CI job runs Claude Code and hangs waiting for input. Afterwards, the team wants to post findings as comments on the right PR line. Which combination?

- Run with `-p` and extract the comments from free text using regular expressions
- Run in interactive mode and answer prompts with a script that types "yes"
- Run with `-p` and JSON Schema-validated output, which CI turns into comments
- Run in interactive mode with a short timeout and copy the final text into the PR

> `-p` avoids waiting for input and the schema yields output a script can read. Free text with regex breaks; simulating answers is fragile and unsafe.

## ccfg-12

The same job generates code and then reviews its own code in the same session. The review almost never flags problems humans find later. What should change?

- Run the review twice in the same session and merge the findings
- Review in another instance, without the generation's reasoning
- Ask in the same session for a more critical and detailed review
- Turn on more reasoning effort in the same review session

> Whoever generated tends not to question their own decisions; an independent instance reviews better. More rigor or effort in the same session keeps the bias.

## ccfg-13

The rule `.claude/rules/api.md` has `paths: ["src/api/*.ts"]`. It applies when editing `src/api/users.ts`, but not when editing `src/api/v2/orders.ts`. Why?

- `*` does not cross folders; to include subfolders the pattern needs `**`
- Path-specific rules only apply to files sitting at the project root
- Each subfolder needs its own `CLAUDE.md` to inherit the rule
- The `paths` field accepts only one level; going deeper requires a Skill

> In a glob, `*` matches names inside one folder and `**` crosses subfolders: `src/api/**/*.ts` covers both. Rules apply in any folder; they do not depend on `CLAUDE.md` or a Skill.
