title: Structured data extraction

# Context
An insurer extracts data from reports, invoices and contracts in PDF into its claims system. Extraction uses the Claude API with JSON schema tools. The data flows into systems that do not accept made-up fields, and doubtful cases go to human review.

# Questions

## output-507

When validation fails, the retry sends only the message "the previous JSON was wrong, fix it". The second attempt fails in another way in half of the cases. What should the retry carry?

- Only the original document again, with a higher temperature to vary the output
- The document to a fresh instance, without the previous attempt, to avoid bias
- The original document, the failed extraction and the specific validation errors
- Only the specific validation errors, to save tokens on the new call

> With the document, the attempt and the exact error, the model knows what to fix and where. Errors alone lose the source; repeating blindly draws another error; discarding the attempt loses the clue of what failed.

## output-508

Some invoices show a printed total that does not match the sum of their items, due to the issuer's own error. The team must record the document as it is, without "fixing" it, but wants to know when this happens. Which schema design?

- Discard inconsistent invoices and ask the issuer to send another copy
- Extract `stated_total` and `calculated_total`, plus a `conflict` boolean
- Repeat extraction until the extracted total matches the sum of the items
- Fill the total with the sum of the items, which is the mathematically correct value

> Keeping both values and the conflict flag preserves the document and exposes the divergence. Repeating until it matches forces invention; correcting alters the record; discarding loses valid documents.

## output-509

Inspection reports contain informal measurements: "about 3 hand spans", "2 meters and a bit", "the size of a door". The schema requires `dimension_m` as a number, and the model invents precise values, such as 0.66 m. What helps most?

- A prompt instruction saying "do not invent measurements that are not in the report"
- Examples of these cases, keeping the original text and a null value
- A conversion table in the prompt (hand span, door, step) for the model to compute meters
- Make `dimension_m` required with two decimal places, to standardize the output

> Examples show how to record what is vague without fabricating precision. A conversion table produces falsely precise numbers; requiring the field forces invention; a generic instruction does not show what to do instead.

## output-510

The team will send 40,000 documents in batch for the first time, with a prompt tested so far only on 20 invoices from a single supplier. How can resubmission costs be reduced?

- Send everything at once and later resubmit only the documents that failed
- Process them synchronously, fixing as it goes
- Split into four equal batches and tune the prompt between one batch and the next
- Tune the prompt on a varied sample (types, suppliers, quality) before sending the batch

> Refining on a representative sample raises first-pass success. Sending everything and resubmitting pays twice for systematic errors; synchronous costs more; tuning between 10,000-document batches still fails in volume.

## output-511

Documents contain dates like "12/03/2025", "2025-03-12" and "12 Mar 25", and amounts like "R$ 1.234,56" and "1234.56". The schema requires ISO dates and numeric amounts, and the JSON always validates, but 3% of dates come with day and month swapped. What should be done?

- Request dates as free text and convert them later with a date library
- Repeat extraction of ambiguous dates until two attempts agree
- Normalization rules in the prompt (DD/MM, decimals), alongside the schema
- Add `format: date` and a regex pattern for the date field to the schema

> The schema guarantees ISO form, but only explicit rules say how to read the source format. `format` accepts the swapped date, which is still valid; free text moves the same ambiguity into code; two attempts can agree on the error.

## output-512

The team limited retries to cases with a good chance of success, so as not to pay for calls that would only make the model invent. In which failures does a retry with the specific error tend to succeed? (Choose 2)

- The deductible amount exists only in the broker's internal system
- The date came as "March/25" instead of the requested ISO format
- The policy number ended up in the claim number field
- The provider's tax ID only appears in an annex that was not sent
- The appraiser's signature is illegible in the scanned image

> Retry fixes format and misplaced fields, because the data is in the document. When the information is not in the input (missing annex, illegible image, external system), retrying only invites invention.

## tooling-511

The extractor has `extract_invoice` and `extract_receipt`, with near-identical descriptions ("extracts data from a tax document"). Simple receipts from freelance providers end up in `extract_invoice` and arrive with empty invoice fields. What should be done?

- Merge the two into an `extract_fiscal` tool with a `type` field filled by the model
- Force `extract_receipt` with `tool_choice` whenever the document has a single page
- Put `extract_receipt` before `extract_invoice` in the list, so it gets priority in selection
- Rewrite the descriptions marking what sets an invoice apart from a receipt

> Descriptions that mark the boundary between similar tools fix selection. Merging mixes different contracts; forcing by page count misses short invoices; list order does not determine selection.

## orch-515

The claims system rejects tax IDs not in the `000.000.000-00` format. Extractions reach the `save_claim` tool with IDs in varied formats, and 2% of saves fail after writing partial data. How can this be prevented?

- Human review of every claim for now
- A hook before `save_claim` that blocks badly formatted IDs and returns the error to the model
- A hook after `save_claim` that undoes the record when the system rejects the ID
- A prompt rule with the required format and three examples of well-formatted IDs

> Intercepting beforehand prevents partial writes and lets the model correct itself. Undoing afterwards already left the system inconsistent; a prompt rule reduces but does not guarantee; reviewing everything is costly and misses the cause.

## orch-516

Every claim goes through the same steps: identify each document's type, extract, validate across documents and save. A dev proposes replacing the current flow with an autonomous agent that decides the steps. What fits best?

- Merge the four steps into a single large prompt, to reduce the number of calls
- Keep a fixed chain, since the steps are always the same
- Use the autonomous agent, which adapts better to whatever documents show up
- Use a coordinator that chooses, for each claim, which steps it will execute

> Predictable steps call for a fixed chain, cheaper and auditable. Autonomy suits open investigations; choosing steps per case risks skipping validation; a single prompt dilutes attention.

## ctx-509

The model already returns a 0-to-1 confidence for each extracted field. The team wants to use that number to send only doubtful fields to human review. What should be done first?

- Use the document's average confidence, sending those below 0.8 to review
- Ignore the number and randomly pick 10% of documents for human review
- Calibrate each field's thresholds with a set of already-labeled documents
- Use 0.9 as the threshold for every field, a conservative and common value

> Model confidence only works for routing after calibration on labeled data, field by field. A fixed threshold ignores how each field behaves; the average hides the bad field; random picks waste the information.
