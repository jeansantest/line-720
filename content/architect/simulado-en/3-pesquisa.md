title: Multi-agent research system

# Context
A consulting firm builds market reports with a coordinator that delegates to subagents: one searches the web, one analyzes internal documents, one synthesizes and one writes the final report with citations. Each subagent has its own tools. Clients pay for accuracy and for the traceability of every number.

# Questions

## orch-507

After synthesis, the report on cold-chain logistics came out without Latin America data, which the client requested. The client accepts waiting a few more hours but not gaps. What should the coordinator do?

- Deliver the report with a note saying Latin America was left without sources
- Evaluate the synthesis, find the gap and re-delegate targeted searches before synthesizing again
- Give the synthesizer the search tools, so that it fills in whatever is missing itself
- Run the entire pipeline again, from search, with twice as many sources per topic

> The coordinator closes the loop: evaluates, re-delegates what is missing and synthesizes again. Search in the synthesizer mixes roles; redoing everything wastes what was fine; a gap note fits when searching is impossible, and here the client prefers to wait.

## orch-508

Three search subagents receive the same topic and return 60% of their sources in common. Time and cost rose without coverage gains. Which change in the coordinator?

- Have the three check a shared list of URLs already visited
- Split the scope among them by subtopic or source type, with no overlap
- Keep the same topic and remove repeated sources in the synthesizer
- Cut down to a single search subagent with a longer prompt

> Partitioning scope avoids duplicate work at the source. Deduplicating at the end still pays for repeated searches; a single subagent loses parallelism; subagents do not share memory with each other.

## orch-509

The coordinator gives the search subagent a 15-step procedure ("search X, then open the first three, then..."). When a topic has sources in other formats, such as spreadsheets and videos, the subagent stalls or follows useless steps. What should change?

- Replace the subagent with a fixed prompt chain, one stage for each current step
- Describe the goal and quality criteria (primary sources, last two years), not the step by step
- Add steps to the procedure specific to spreadsheets, videos and other formats
- Few-shot examples of each format using the same steps

> Goals and criteria let the subagent adapt to what it finds. More steps only postpone the next unexpected format; examples of the same script keep it rigid; a fixed chain worsens adaptation.

## orch-510

To save time, the analysis subagent began calling the synthesizer directly, bypassing the coordinator. Since then, analysis failures vanish from the logs and the coordinator does not know what was synthesized. Which design?

- Merge analysis and synthesis into a single subagent with both roles
- Give the coordinator read access to each subagent's own logs
- Route all communication between subagents through the coordinator
- Keep the direct calls and write a log inside each subagent

> A central hub gives visibility, uniform error handling and flow control. Scattered logs do not restore control; merging roles loses specialization; reading logs later decides nothing in time.

## orch-511

The coordinator receives the request, writes that it will delegate search and analysis, but answers alone, without creating subagents. Its prompt says to delegate and the subagent descriptions were reviewed. In the logs it never even tries to create a subagent. What is the most likely cause?

- The coordinator uses a smaller model, which cannot plan the delegation itself
- The subagents have no system prompt of their own, so the coordinator avoids them
- The coordinator's allowed tools omit the one that creates subagents
- The subagent descriptions are too short for the coordinator to pick one of them

> Without the subagent-creating tool among the allowed ones, the coordinator cannot delegate, however good the prompt. Descriptions were already reviewed; model size and subagent prompts do not prevent the attempt.

## tooling-504

The search subagent has a generic `fetch_url` tool and sometimes brings pages from authorless aggregators, which the client does not accept as sources. The client keeps a list of 200 approved domains. Which solution?

- Put the domain list in the subagent's system prompt, with the order to respect it
- Keep `fetch_url`; the synthesizer drops sources off the list
- Create a reviewer subagent that checks sources at the end, before delivery
- Replace `fetch_url` with `load_document`, limited to approved domains

> A constrained tool prevents the problem at the source. A list in the prompt is probabilistic; filtering later wastes the search and may let some through; a reviewer at the end finds out late, after synthesis.

## tooling-505

In the final step, the synthesizer must call the `emit_report` tool, whose schema the report writer uses. Before that, it sometimes uses `verify_fact` to check dates. In 6% of runs it ends by answering in text. The model accepts forced tool choice. What should be configured?

- Force `emit_report` with `tool_choice` on every call, starting from the first
- Remove `verify_fact`, so that `emit_report` is the only tool available
- Keep `tool_choice: auto` and stress in the prompt that output must use the tool
- Force `emit_report` with `tool_choice` only on the final call, after the checks

> Forcing only at the final step guarantees the format without removing the checks. Forcing from the start prevents using `verify_fact`; removing the tool loses checking; `auto` still allows text.

## ctx-506

The analyzers return long texts with all their reasoning, and the synthesizer's context overflows on large reports. When trimmed, it is precisely the end of the texts, where conclusions are, that gets lost. What should change?

- Have the coordinator summarize each analyzer's output in prose before passing it on
- Send the synthesizer only the five findings each analyzer considers strongest
- Have analyzers return key facts, citations and relevance in a structured format
- Move the synthesizer to a model with a larger context window and the same prompt

> Lean structured output at the source fits the budget without losing sources. A larger window postpones the problem; prose summaries lose the link to sources; cutting to five drops findings with no shared criterion.

## ctx-507

The synthesizer flags a conflict between "US$ 3 bn market" and "US$ 7 bn market". Later an analyst finds the first figure is from 2021 and only counts business sales. The synthesizer had no way of knowing. What prevents these false conflicts?

- Give the synthesizer a search tool to check the origin of conflicting figures
- Discard data older than three years before sending it to the synthesis step
- Require subagents to deliver date, scope and method along with every figure
- Instruct the synthesizer to always prefer the most recent figure in a conflict

> Origin metadata allows figures to be compared correctly. Preferring the newest hides scope differences; search in the synthesizer mixes roles; dropping old data loses historical series.

## output-501

The analysis subagent extracts sources cited in internal studies. Some studies cite inline ("Silva, 2024"), others only in a bibliography at the end, others in footnotes. In those last two cases, extraction comes back empty. What helps most?

- A schema with three source fields, one for each place a citation may appear
- An instruction saying citations may appear in the text, at the end or in notes
- A prior step that converts documents to plain text, without notes or sections
- Extraction examples for each citation structure

> Varied examples teach finding the data in different structures. Separate fields do not teach where to look; a generic instruction does not show how; converting to plain text may erase the notes themselves.
