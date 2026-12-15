---
project_id: cash-forecasting
layout: post
project_action:
  label: "Inspect the cash forecast"
  url: "#implementation"
case_study: true
title: Short-horizon cash forecasting
summary: "A seven-day proof of concept evaluated over a four-week trial."
case_overview:
  problem: "Short-horizon incoming-cash planning"
  contribution: "Built and evaluated a seven-day forecasting proof of concept"
  outcome: "Four-week trial completed; reported 77% weekly accuracy"
  status: "Completed trial"
---

In Rio Tinto Commercial Services, I developed and evaluated a **seven-day cash-collections forecasting proof of concept**. The **four-week trial** reported **77% weekly accuracy** and supported the team’s decision to continue developing forecasting.

The proof of concept estimated invoice-level clearance probabilities, weighted them by invoice value and aggregated them into daily forecasts. Business-unit and payment-term views helped the team examine the differences behind the portfolio total. This was a completed trial, with a longer evaluation needed to establish ongoing performance.

## The question behind the model

An invoice due date says when a customer should pay. Collections planning needs a view of when invoices are likely to clear. I developed and evaluated the proof of concept using invoice-level predictions and recorded clearance outcomes.

The monitoring package compared daily and weekly forecasts with recorded invoice clearances. The outcome being predicted mattered: accounting clearance and bank receipt are different events, so the evaluation needed to state which one it measured.

The 77% is the reported measure from the four-week trial. Daily and weekly results need to be read separately, with the scoring period and aggregation level stated. A longer evaluation against simple baselines would be needed to judge ongoing performance.

## A cash-specific example you can inspect

The public companion uses a **fictional ledger of 34 invoices**, including a new customer, an unpaid balance, a late-posted receipt and an invoice that had not yet been issued. It makes **six rolling seven-day forecasts**. Its inputs, methods and results are independent of the professional trial.

Each forecast is issued at the end of a Sunday and covers the following Monday through Sunday. The comparison uses two simple methods:

- **Due-date baseline:** schedule each known open invoice on its due date. Move dates already in the past to the next day.
- **Delay-adjusted:** add the customer’s median observed payment delay to the due date, using only receipts known by the forecast cutoff. Use the portfolio median for a new customer, or zero delay if there is no history. Round a fractional median delay up to a whole day and move past predictions to the next day.

Both methods start from the same open-invoice snapshot. Neither can read those invoices’ eventual receipt dates. Scoring uses subsequent receipts from that known population, so this example does not forecast future billing.

## What the executed comparison shows

<figure class="result-figure"><img src="/assets/images/results/cash-forecast-windows.png" width="1700" height="935" alt="Six fictional weekly forecasts and actual receipts; full values and error measures follow in the tables." aria-describedby="cash-result-caption" decoding="async" /><figcaption id="cash-result-caption">The delay-adjusted method has lower average error on this fixture, but both methods substantially over-forecast the zero-receipt week. Full values follow below. <a href="/assets/images/results/cash-forecast-windows.png">View full-size chart</a>.</figcaption></figure>

| Seven-day window in 2026 | Actual receipts | Due-date baseline | Delay-adjusted |
| --- | ---: | ---: | ---: |
| 01-05–01-11 | $3,900 | $8,200 | $6,300 |
| 01-12–01-18 | $4,500 | $7,980 | $5,980 |
| 01-19–01-25 | $7,290 | $9,890 | $6,040 |
| 01-26–02-01 | $0 | $7,590 | $5,390 |
| 02-02–02-08 | $10,110 | $12,910 | $10,610 |
| 02-09–02-15 | $4,250 | $6,050 | $6,050 |

| Measure across six windows | Due-date baseline | Delay-adjusted |
| --- | ---: | ---: |
| Mean absolute weekly error | $3,761.67 | $2,136.67 |
| Mean bias: forecast minus actual | +$3,761.67 | +$1,720.00 |

Mean absolute error gives the average size of the weekly miss in dollars. Bias shows direction: a positive value means over-forecasting. Dollar error remains defined in a zero-receipt week, where a percentage error based on actual receipts would not.

**The lower average error does not make the delay-adjusted method reliable.** In January 26–February 1, actual receipts were **$0**, while it forecast **$5,390**. Moving overdue items to the next day repeatedly pulls unresolved balances into the forecast. Completed-payment medians can also under-represent customers whose invoices remain unpaid. The fixture deliberately exposes these weaknesses; it is an implementation example, not independent evidence of real forecasting performance.

## The information cutoff is part of the model

A payment received on January 2 but posted on January 6 is unavailable to the January 4 forecast. The example keeps the cash-receipt date separate from the date the information became known. Unposted receipts can therefore leave an invoice apparently open and cause an over-forecast.

The same rule applies to new invoices: an item issued after the cutoff is excluded, even if its receipt later falls inside the forecast window. Training history is rebuilt at every origin, and the saved output lists the history IDs used for every prediction.

This follows the logic of [rolling-origin forecast evaluation](https://otexts.com/fpp3/toolbox.html): evaluate future windows using information available at each issue date. The separation also addresses [data leakage](https://scikit-learn.org/stable/common_pitfalls.html#data-leakage), where future information makes an evaluation look better than it should.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect the cash example <span>Dated inputs, forecasts, results and tests</span></summary>

## Reproduce the comparison

From the repository root, run with Python 3.10 or later; the forecast and tests need no packages or accounts:

```bash
python projects/cash-forecasting/demo.py
python -m unittest discover -s tests -p test_cash_forecasting.py -v
```

The code builds a snapshot before predicting. Open items contain only invoice identifiers, customer, currency, amount and due date. Future receipt fields are removed.

```python
snapshot = as_of(data['invoices'], issue_on)
predictions = predict(snapshot)
```

Seven tests cover future-outcome isolation, late posting, new-customer fallback, invoices not yet issued, exact forecast-window boundaries, monetary reconciliation, zero-receipt error calculations and invalid inputs. Currency checks reject mixed-currency inputs. The output retains all six origins and every invoice prediction, along with an input hash. A normal run checks the saved snapshot; `--write` explicitly refreshes it.

[Fictional invoice ledger](https://github.com/placenciohid/Resume/blob/main/projects/cash-forecasting/invoices.json) · [Forecast and scoring code](https://github.com/placenciohid/Resume/blob/main/projects/cash-forecasting/demo.py) · [All six windows and invoice predictions](https://github.com/placenciohid/Resume/blob/main/projects/cash-forecasting/results.json) · [Tests](https://github.com/placenciohid/Resume/blob/main/tests/test_cash_forecasting.py) · [Regenerate the chart](https://github.com/placenciohid/Resume/blob/main/projects/cash-forecasting/plot.py)

</details>

## What a production extension would need

This example assumes one full receipt per invoice, one currency and complete observation through each test window. Partial payments, reversals, exchange rates, disputes and calendar effects would need explicit treatment. A longer evaluation should examine bias, overdue balances, new customers and whether uncertainty ranges are useful to the team making the cash decision.
