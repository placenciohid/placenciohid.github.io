---
project_id: payment-reconciliation
layout: post
case_study: true
title: Payment reconciliation and exception review
summary: Whole-payment controls that keep matches, missing evidence and clearing status distinct.
project_action:
  label: Inspect the payment review
  url: "#implementation"
case_overview:
  problem: Multi-invoice payments and fragmented evidence
  contribution: Document-to-line comparisons, exception views and review controls
  outcome: Delivered a shared remittance review workflow
  status: Tool delivered; source maintenance continues
---

I developed a shared payment-reconciliation tool in Rio Tinto Commercial Services, connecting remittance documents, invoice comparisons and exceptions in one review workflow. It helped the team distinguish payments ready for review from those needing further investigation.

My contribution covered document-to-line comparisons, source exceptions and review controls. An important design decision was to assess the **whole payment**: one matching invoice could not hide a difference elsewhere in the same remittance. The tool was delivered and tested; maintenance continues as upstream sources change.

## The working unit was a payment, not a green line

A remittance can contain several invoice components, including provisional and final references. One line can agree while another line in the same payment remains unresolved. A dashboard that treats the first match as permission to release the payment can hide the exception that matters.

My work connected the payment document and its invoice-level detail, source comparisons, document links and review information. Acceptance checks covered complete payments as well as individual lines. The workflow kept incomplete comparisons visible instead of converting missing source evidence into a confirmed open or cleared status.

## Separate the evidence before deciding what it means

| Evidence | What it can establish | What remains separate |
| --- | --- | --- |
| Invoice comparison | Whether referenced components and amounts agree | Whether the entire payment passes review |
| Extracted payment-advice total | Whether the document total agrees with its lines | Whether the extraction itself is correct |
| Accounting clearing state | Whether the source records a matched item as cleared | Whether a bank receipt is independently confirmed |
| Bank evidence | A payment amount or reference to investigate | Invoice-level clearing and reviewer decisions |
| Review history | Who reviewed an exception and the recorded decision | A replacement for missing source evidence |

Missing, ambiguous or incomplete comparisons remain **Unknown**. A cancellation flag that is unavailable is different from a matched source record with an explicit non-cancelled state. These distinctions matter because a refresh can complete successfully while important business evidence is still missing.

Payment values describe the documents under review. The related collections reporting is covered in the [collections reporting case](/work/commercial-reporting.html).

## An independent whole-payment example

The public implementation uses **six fictional payments**. Each payment contains two invoice lines. It evaluates line comparisons, the advice total, the extracted document total and any supplied bank amount. It produces a review result; it never executes a clearing action.

### One matching line is not a complete payment

![Fictional payment review: P2 has a matching first line and a difference on the second, so the whole payment is blocked. P5 has missing cancellation evidence, so its review state remains Unknown.](/assets/images/results/payment-review.png)

*Public example, using fictional inputs. Fictional payment review: P2 has a matching first line and a difference on the second, so the whole payment is blocked. P5 has missing cancellation evidence, so its review state remains Unknown.*

| Payment | Evidence in the fixture | Review result |
| --- | --- | --- |
| P1 | Both lines and document totals agree | Ready for review |
| P2 | One matched line; one source amount differs | Blocked |
| P3 | One invoice reference has no source match | Unknown |
| P4 | Extracted document total disagrees | Blocked |
| P5 | Cancellation status is unavailable | Unknown |
| P6 | Source records both lines as cleared; no bank evidence supplied | Ready for review; bank confirmation remains separate |

The fixture produces **two ready documents**, **two blocked** and **two unknown**. Ready-document values total **USD 600.00**, counted once per payment. These are fictional review results, separate from the professional outcome above.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect whole-payment review <span>Evidence states, exceptions and document counting</span></summary>

## Reproduce the review

```bash
python projects/payment-reconciliation/demo.py
python -m unittest discover -s tests -p test_reporting_and_ingestion.py -v
```

The standard-library example retains line results, whole-payment state, source clearing state and bank-evidence status as different fields. It rejects duplicate line identities and non-finite amounts. A one-cent tolerance is explicit. Missing bank evidence is displayed separately; it does not turn an accounting clearing observation into bank confirmation.

[Source and fictional inputs](https://github.com/placenciohid/Resume/blob/main/projects/payment-reconciliation/demo.py) · [All payment results](https://github.com/placenciohid/Resume/blob/main/projects/payment-reconciliation/results.json) · [Control tests](https://github.com/placenciohid/Resume/blob/main/tests/test_reporting_and_ingestion.py)

</details>

## What the example leaves to the operating process

A production workflow also needs governed source coverage, approved matching rules, handling of installments and short payments, document access and accountable review decisions. The public example makes the evidence states inspectable; it does not recreate the employer’s systems, customer data or approval workflow.
