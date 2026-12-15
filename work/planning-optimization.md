---
project_id: planning-optimization
layout: post
project_action:
  label: "Inspect the planning model"
  url: "#implementation"
case_study: true
title: Annual planning optimization
summary: "$746K in confirmed savings identified through a rebuilt Python planning model."
case_overview:
  problem: "Annual financial planning"
  contribution: "Rebuilt the Excel model as a Python linear program"
  outcome: "$746K savings identified; separate $7.3M exposure diagnostic"
  status: "Model rebuilt and planning outputs reviewed"
---

At Rio Tinto’s Borates Digital team, I rebuilt a legacy Excel annual planning model as a **Python linear program in Palantir Foundry**. The work identified **$746K in confirmed savings** and flagged a separate **$7.3M over-commitment diagnostic**.

I translated the spreadsheet’s optimization logic into code and examined the resulting plans and diagnostics. This made the objective, inputs and operating constraints directly inspectable, helping the planning review distinguish a higher-value plan from commitments the operation could not support.

## The planning decision

The model helped choose a plan that improved financial contribution while respecting operating and commercial limits. A higher-value plan is useful only if the operation can deliver it. The review therefore needed to cover the product mix, the capacity it consumed and the commitments it could support.

## My contribution

I reviewed the financial objective alongside capacity use and commercial commitments. The savings finding and the over-commitment diagnostic answered different questions: where the plan could improve, and where proposed commitments needed further attention.

## A product-planning example you can run

The public companion uses **fictional single-period inputs** to make the decisions visible. It chooses how many tonnes of two product grades to make. Both use shared throughput and processing capacity, and each has a demand limit. All quantities and dollar values below are invented teaching inputs, separate from the Rio Tinto result.

| Input | Grade A | Grade B |
| --- | ---: | ---: |
| Contribution per tonne | $70 | $50 |
| Processing hours per tonne | 2 | 1 |
| Maximum demand | 6 tonnes | 8 tonnes |

Total throughput is limited to **10 tonnes**, with **14 processing hours** available. The model maximizes `70 × A + 50 × B` subject to those limits and nonnegative production quantities. Quantities are continuous; the example does not model indivisible batches.

![Fictional product-plan comparison: feasible region, baseline at 2 tonnes of A and 8 of B, optimum at 4 and 6, and an infeasible commitment of 6 and 6.](/assets/images/results/product-plan.png)

### What the model changes

| Plan | Grade A | Grade B | Contribution | Feasible? |
| --- | ---: | ---: | ---: | --- |
| Illustrative baseline | 2 t | 8 t | $540 | Yes |
| Optimized mix | 4 t | 6 t | $580 | Yes |
| Proposed commitments | 6 t | 6 t | — | No |

The optimized mix adds **$40 of contribution** against the illustrative baseline without increasing either capacity limit. Both plans use all 10 tonnes of throughput; the optimized mix also uses the processing hours that the baseline leaves spare. The baseline is a comparison plan, not a claimed reconstruction of an internal planning process.

The proposed 6/6 commitment would require **12 tonnes of throughput and 18 processing hours**. The audit reports the 2-tonne and 4-hour shortfalls. Requiring those quantities as minimum deliveries makes the model infeasible, and the code returns no production plan.

### How much is an extra hour worth?

One extra processing hour raises the best contribution from **$580 to $600**. Three extra hours raise it to **$620**, because Grade A’s demand limit becomes binding before all the added hours can be used. This is why a local marginal value should be checked by solving the changed plan rather than multiplied indefinitely.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect the planning model <span>Inputs, source, results and checks</span></summary>

## Reproduce the example

From the root of the portfolio repository, use the pinned optional analysis environment:

```bash
python -m pip install -r requirements-analysis.txt
python projects/planning-optimization/demo.py
python -m unittest discover -s analysis_tests -p test_planning_optimization.py -v
```

The model uses [SciPy’s `linprog` solver](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.linprog.html) with HiGHS. Because the solver minimizes, contribution enters with a negative sign. Resource coefficients and capacities are read from the input file; demand caps become upper bounds.

```python
result = linprog(
    c=[-p['contribution_usd_per_tonne'] for p in products],
    A_ub=[r['coefficients'] for r in resources],
    b_ub=[r['capacity'] for r in resources],
    bounds=[(lo, p['max_demand_tonnes'])
            for lo, p in zip(lower, products)],
    method='highs',
)
```

The implementation recomputes capacity use and contribution from the solution quantities. Its tests also check the optimum against a hand-derived upper bound, verify the infeasible commitments and check the capacity-change calculations. The saved result retains an input hash and environment versions; a normal run checks the input hash and computed outputs against the snapshot. `--write` explicitly refreshes the snapshot.

[Fictional inputs](https://github.com/placenciohid/Resume/blob/main/projects/planning-optimization/inputs.json) · [Solver and independent audit](https://github.com/placenciohid/Resume/blob/main/projects/planning-optimization/demo.py) · [Saved results](https://github.com/placenciohid/Resume/blob/main/projects/planning-optimization/results.json) · [Tests](https://github.com/placenciohid/Resume/blob/main/analysis_tests/test_planning_optimization.py) · [Rebuild the figure](https://github.com/placenciohid/Resume/blob/main/projects/planning-optimization/plot.py)

</details>

## Where the example stops

This is a small, continuous, single-period product-mix model with fixed demand caps and contribution rates. A production planning model would need the relevant time periods, inventory movements, commercial obligations and uncertainty. The professional implementation and its financial findings remain separate from this public example.
