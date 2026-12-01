title: Developer productivity with Claude

# Context
A company builds, with the Claude Agent SDK, an internal assistant that helps devs understand legacy systems, generate boilerplate and automate tasks. It uses the built-in tools (Read, Write, Edit, Bash, Grep, Glob) and MCP servers with the service catalog and the ticket system.

# Questions

## tooling-506

A dev asks "how does authentication work in this system?". The assistant opened all 120 files in `src/` with Read before answering, and the answer came out generic and slow. Which strategy is better?

- Find files with `auth` in their path using Glob and open all of them with Read
- Read the README and answer from it, without opening any code files
- Use Bash with `cat src/**/*` to load everything in one go
- Find entry points with Grep and follow the imports with Read

> Building understanding incrementally, from entry points to dependencies, focuses on what matters. Glob by name misses auth files with other names; the README may be outdated; loading everything repeats the problem.

## tooling-507

The catalog MCP server has a `find_service` tool that returns each service's owner, dependencies and SLA. Still, the assistant prefers searching the code with Grep and answers without owner or SLA. The current description is "searches services". What should be done?

- Put "always use the catalog for questions about services" in the system prompt
- Expose the catalog as a resource, besides the tool, so the assistant sees it
- Expand the `find_service` description, saying what it returns that the code does not have
- Remove Grep so only the catalog tool is left

> A rich description shows why the MCP tool beats Grep for that question. Removing Grep hurts other tasks; a prompt rule creates a keyword shortcut; a resource helps discover data but does not explain the tool.

## tooling-508

To cut unnecessary calls, the team is reviewing the assistant's logs and marking which built-in tool choices fit each task. Which tool–task pairs are right? (Choose 2)

- Grep to list the files in a folder by their extension
- Glob to find all `**/*.stories.tsx` files in the project
- Grep to find where the message "token expired" is generated
- Glob to find which files import the `useAuth` hook
- Edit to recreate from scratch an entirely new generated file

> Glob matches paths; Grep searches content. Finding who imports something is a content search (Grep); a whole new file is Write; listing by extension is a path pattern (Glob).

## tooling-509

The `tickets(action, ...)` tool handles nine actions (create, comment, close, reopen...) with 25 optional parameters. The assistant sends one action's parameters on another, such as `close_reason` when commenting. The description already lists the nine actions. Which change reduces errors most?

- Validate in the tool and return an error when a parameter not belonging to the action arrives
- Few-shot examples of correct calls in the system prompt
- Split into specific tools, such as `create_ticket` and `close_ticket`, each with only its parameters
- Turn `action` into an enum and add call examples of each action to the description

> Per-action contracts remove parameters that do not fit. An enum and examples still keep all 25 parameters together; validation only catches after the error; prompt examples do not change the contract.

## ccfg-507

The `/check-deploy` script the whole team uses lives in one dev's `~/.claude/commands/`. When he goes on vacation, nobody has the command. The team wants everyone to have it and changes to go through review. What should be done?

- Move the script into a project Skill, versioned in git
- Ask each dev to copy the file into their own `~/.claude/commands/` folder
- Paste the script into the project `CLAUDE.md`
- Expose the script as a tool of an MCP server at each person's user scope

> Team assets belong in project scope, which goes through review. Personal copies diverge; `CLAUDE.md` always loads and is not invocable; user scope remains personal.

## ccfg-508

A migration script breaks when `cancellation_date` comes in null. The dev already asked twice to "handle nulls carefully" and each version did it differently: one used today's date, the other skipped the record. What is the next request?

- Ask Claude to review the whole script looking for similar problems
- Ask for a third version and pick, out of three, the one that seems most correct
- Describe in prose, in more detail, what handling nulls carefully means
- A test case with a null record as input and the expected output for it

> A concrete input/output example pins down the behavior prose left ambiguous. Reviewing the script does not say what is right; choosing among versions does not converge; more prose repeats the ambiguity.

## ccfg-509

The `/new-service` Skill creates a service skeleton from a name. New devs call it without an argument because they do not know it expects a name, and the result comes out as `unnamed-service`. The team wants to guide whoever invokes it, without blocking anyone. What should be configured?

- A rule in `CLAUDE.md` always asking for the name before running the Skill
- A `UserPromptSubmit` hook that blocks `/new-service` with no text after it
- A default name in the Skill, to be renamed later by the dev themselves
- `argument-hint` in the Skill's frontmatter, indicating the expected name

> `argument-hint` shows whoever invokes it which parameter the Skill expects. A `CLAUDE.md` rule is indirect; the hook blocks without guiding; a default name is the current problem.

## orch-512

The assistant has a `security-reviewer` subagent, configured with its own tools and prompt, but it is almost never used, even on requests like "check whether this endpoint leaks data". Its description is "helper agent". What should be adjusted?

- Add to the main prompt a list of words that should trigger the reviewer
- Move the reviewer's content into the main prompt and remove the subagent
- Rewrite the description saying what it does and when to use it
- Give the subagent more tools, so that it becomes useful for more kinds of request

> The description in the subagent definition is what guides delegation. More tools do not make the choice clearer; a word list is fragile; folding it into the main prompt loses isolation.

## orch-513

The assistant opens pull requests through the `open_pr` tool. The team wants no PR opened unless tests passed locally in the same task. CI already runs tests after the PR is opened. What guarantees the rule?

- The existing CI, which already blocks merging when any test does not pass
- Prompt examples of running tests before the PR
- `open_pr` works only if there is a record of passing tests in the current task
- A hook after `open_pr` that runs the tests and comments the result on the PR

> A code prerequisite prevents the action before it happens. A hook afterwards and CI act with the PR already open; prompt examples reduce but do not guarantee.

## output-502

The assistant classifies open bugs' severity in four levels. Two people asking for the same analysis get different levels for similar bugs. Today the prompt only lists the level names. What brings consistency?

- Few-shot examples of one bug per level, with no written criteria between them
- A second instance that reviews the severity assigned by the first one
- Reduce to two levels, which are easier to tell apart
- Written criteria for each level, with concrete examples of bugs at each one

> Explicit criteria with examples per level define the boundary. Examples without criteria leave the reason implicit; another instance inherits the same lack of criteria; two levels lose information the team uses.
