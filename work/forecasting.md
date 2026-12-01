---
project_id: forecasting
layout: post
project_action:
  label: "Run the public example"
  url: "#implementation"
case_study: true
title: Production forecasting for year-ahead planning
description: A 365-day production forecast and an auditable evaluation approach.
summary: Forecast error reduced by 21% against the prior baseline.
case_overview:
  problem: "Year-ahead production planning"
  contribution: "Data preparation, multi-horizon forecasting and evaluation"
  outcome: "21% lower forecast error against the prior baseline"
  status: "Model developed and evaluated"
---

The planning team needed a view of production across the coming year, rather than only the next few operating days. At Rio Tinto’s Borates Digital team, I developed a **365-day production forecasting pipeline using a Temporal Fusion Transformer**, with **21% lower forecast error against the prior baseline**.

## My contribution

I worked on data preparation, the multi-horizon forecasting pipeline and its evaluation. The model choice followed the planning horizon: inputs need to distinguish past observations from information that would actually be known when a future forecast is issued. Model size is secondary to that availability contract.

The reported improvement is relative to the earlier baseline. The public material does not reproduce the internal training data or establish a separate cash-saving result. The planning optimization model is a different project, described in [Annual planning optimization](https://placenciohid.github.io/work/planning-optimization.html).

## How to evaluate a forecast fairly

A forecast should be tested using the information available on its issue date. Randomly splitting time-series rows can let future information influence a past prediction. The public reference demonstrates rolling-origin evaluation: refit using preceding observations, predict the next complete window, and retain the issue date beside every prediction.

It compares a previous-week baseline with a trend-and-weekday model on **91 held-out daily predictions** from a fictional series. These public results explain the evaluation design; they are separate from the professional 21% improvement.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect the evaluation <span>Source, results & reproduction</span></summary>

{% include technical-forecasting.md %}

</details>

## What I would monitor after a model change

Aggregate error can hide the horizons that matter to a planner. I would check bias and error by lead time, performance around shutdowns or process changes, and whether uncertainty ranges achieve their stated coverage. The saved prediction-level trail makes those checks possible.

Related professional work: [Annual planning optimization](https://placenciohid.github.io/work/planning-optimization.html) · [Cash forecasting trial](https://placenciohid.github.io/work/cash-forecasting.html).
