---
project_id: planning-optimization
layout: post
case_study: true
title: Annual planning optimization
summary: "$746K in confirmed savings identified through a rebuilt Python planning model."
case_overview:
  problem: "Annual financial planning"
  contribution: "Rebuilt the Excel model as a Python linear program"
  outcome: "$746K savings identified; separate $7.3M exposure diagnostic"
  status: "Model rebuilt and planning outputs reviewed"
---

At Rio Tinto’s Borates Digital team, I rebuilt a legacy Excel annual EBITDA planning model as a **Python linear program in Palantir Foundry**. The work identified **$746K in confirmed savings** and surfaced a separate **$7.3M over-commitment diagnostic**.

## The decision

The planning question was how to choose a financially attractive plan while respecting the model’s operating and commercial limits. Moving the logic into Python made the objective, constraints and inputs explicit and inspectable, rather than dependent on a sequence of spreadsheet operations.

## My contribution

I translated the existing optimization logic into a linear program and examined its proposed plan and diagnostic outputs. A useful review needs both the objective value and the constraints behind the solution: whether a limit is binding, whether an input makes the plan infeasible, and whether an apparently better plan can actually be executed.

The $746K describes savings identified through the planning work. The $7.3M describes over-commitment exposure identified; it is not an additional saving or cash recovered.

## A public implementation you can inspect

The [capacity-constrained scheduling implementation](https://github.com/placenciohid/Resume/tree/main/projects/optimization/) opens up the mechanics using fictional operating-room data. It defines capacity limits and an objective, checks feasibility and compares a first-fit plan with an exact optimum. The application domain differs from mining; the useful connection is making the objective and constraints visible and comparing plans under the same rules.

```bash
python projects/optimization/demo.py
```

Inspect [the objective and constraints](https://github.com/placenciohid/Resume/blob/main/projects/optimization/demo.py) and [the saved solution comparison](https://github.com/placenciohid/Resume/blob/main/projects/optimization/results.json). These synthetic outputs do not reproduce the employer’s financial result.

## What a planning model needs beyond a solver

A model needs agreed input ownership, a reviewable set of constraints, and a process for investigating infeasibility. Sensitivity to a demand or capacity assumption can be more useful to the business than a single optimal number. The public example demonstrates the feasibility and comparison contract; internal planning assumptions and source data remain with their owner.

[Production forecasting](https://placenciohid.github.io/work/forecasting.html) · [Professional case](https://placenciohid.github.io/work/planning-optimization.html)
