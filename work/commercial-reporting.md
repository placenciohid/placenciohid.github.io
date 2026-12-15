---
project_id: commercial-reporting
layout: post
project_action:
  label: "Inspect the reporting controls"
  url: "#implementation"
case_study: true
title: "Collections reporting and balance controls"
description: "Current receivables information backed by clear matching and counting rules."
summary: "Rebuilding recurring receivables reporting with explainable scope, historical balances and credit netting."
case_overview:
  problem: "Recurring collections and reconciliation review"
  contribution: "Reporting, hourly aging and document-level controls"
  outcome: "Shared view of overdue balances, payments and exceptions"
  status: "Reporting delivered; related workflow development continues"
---

I delivered Atlantic Aluminium collections reporting and an **hourly receivables-aging feed** in Rio Tinto Commercial Services. The shared reporting brought overdue balances, account credits and customer follow-up information together for recurring collection reviews.

The work involved more than presenting SAP data. I worked on the rules that determine which customers and accounting items appear, how balances reconcile to the source report, and how month-end positions remain accurate after later payments. The result was a shared way to review both current balances and historical positions.

## Rebuilding the report meant rebuilding its rules

The difficult part was making the reported population and balances explainable. I worked on the receivables reconstruction and comparison with the source report: which customers belong in scope, which items remain open, how amounts are signed and which currency is being compared.

The implementation separates the common open-item calculation from customer-scope selection. That makes it possible to inspect excluded customers alongside included ones instead of making them disappear before the comparison. Report reconciliation compares the same currency and document population, with a separate view of mismatches.

Open/cleared status also needs the full accounting-line identity. A company, fiscal year, document and line identify an item more precisely than an invoice number alone. A cleared line must not remove another still-open line from the same document.

## Making historical and live positions distinguishable

The Sundry reporting work added month-end positions alongside the live view. A historical balance needs items posted by the selected date that were still open on that date—even if they have since cleared. Applying today’s closed status to last month’s report would rewrite history.

The reporting distinguishes **gross overdue, full available account credit and net overdue**. Credit is applied within the same account and original currency. Its deduction is capped at the overdue amount, while surplus credit stays visible. Customer/rules analysis supports scope review; it does not, by itself, establish who owns collection responsibility.

The delivered outcome is a recurring reporting and review workflow. Hourly refresh describes cadence; source freshness, population coverage and unresolved records still need their own checks. Payment reconciliation is a separate workflow, described in [Payment reconciliation and exception review](/work/payment-reconciliation.html).

## A historical-position example you can run

The public companion uses **12 fictional ledger lines**, two companies and two currencies. It includes an invoice that clears after January month end, a future posting, surplus credit, a reused document number and an unresolved source status. It is independent of the internal reports.

### A later payment should not rewrite month end

![Fictional company A, Red account, USD: overdue invoice lines total 1,000 at January 31 and 200 at February 28. The 1,000 line clears on February 10; the separate 200 line becomes overdue in February.](/assets/images/results/collections-month-end.png)

*Public example, using fictional inputs. Fictional company A, Red account, USD: overdue invoice lines total 1,000 at January 31 and 200 at February 28. The 1,000 line clears on February 10; the separate 200 line becomes overdue in February.*

| January 31 resolved scope | Gross overdue | Full available credit | Credit deducted | Net overdue |
| --- | ---: | ---: | ---: | ---: |
| USD | 1,800.00 | 350.00 | 350.00 | 1,450.00 |
| CAD | 600.00 | 700.00 | 600.00 | 0.00 |

The remaining **CAD 100.00** stays visible as surplus credit. Credit on another customer or in another company does not reduce these balances. The table preserves currencies separately; it does not manufacture a combined monetary total.

One unresolved line remains in a review queue and the output labels the position **incomplete**. The figures describe the resolved population, rather than silently treating the unresolved balance as zero.

### A later clearance must not change an earlier position

For the fictional Red account in company A, the USD invoice cleared on February 10 is open at January 31. Its **1,000.00** overdue balance appears in that earlier position. By February 28, only a different **200.00** invoice remains overdue on that account. The saved output retains both positions and their source-line keys.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect the reporting controls <span>Historical status, credit netting and source identity</span></summary>

## Reproduce the positions

```bash
python projects/commercial-reporting/reporting_controls.py
python -m unittest discover -s tests -p test_reporting_and_ingestion.py -v
```

The standard-library implementation uses `Decimal` for amounts and groups credit by tenant, company, customer and currency. Duplicate accounting-line keys raise an error. Its scope is deliberately small: positive invoice balances and signed on-account entries, without foreign-exchange conversion or partial-allocation history. Credit netting is a reporting adjustment within the selected scope, not an invoice-level cash allocation. Independently netted category views need an allocation policy before their results can be combined.

[Calculation and fictional inputs](https://github.com/placenciohid/Resume/blob/main/projects/commercial-reporting/reporting_controls.py) · [Both saved positions](https://github.com/placenciohid/Resume/blob/main/projects/commercial-reporting/reporting-controls-results.json) · [Control tests](https://github.com/placenciohid/Resume/blob/main/tests/test_reporting_and_ingestion.py)

The earlier [whole-remittance fixture](https://github.com/placenciohid/Resume/blob/main/projects/commercial-reporting/demo.py) remains available. It demonstrates exact invoice matching and document-level counting; the newer [payment-review case](/work/payment-reconciliation.html) explains why line comparisons, whole-payment review and recorded clearing state should remain separate.

</details>
