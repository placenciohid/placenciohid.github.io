---
project_id: cash-forecasting
layout: post
case_study: true
title: Short-horizon cash forecasting
summary: "A seven-day proof of concept evaluated over a four-week trial."
case_overview:
  problem: "Short-horizon incoming-cash planning"
  contribution: "Built and evaluated a seven-day forecasting proof of concept"
  outcome: "Four-week trial completed; reported 77% weekly accuracy"
  status: "Completed trial"
---

In Rio Tinto Commercial Services, I developed a **seven-day receivables forecasting proof of concept** and evaluated it over a **four-week trial**. Its reported weekly accuracy was **77%**. The trial provided evidence for the team to continue developing forecasting.

## The decision and my contribution

The team wanted to understand whether incoming cash could be forecast from receivables information. I developed and evaluated the proof of concept, comparing forecast receipts with actual receipts over the trial. Invoice due dates and payment dates can differ, so an invoice schedule alone does not describe payment behaviour.

## What the trial establishes

This is a completed proof of concept, rather than an ongoing production service. The 77% is the reported weekly trial measure; it is not presented as a universal accuracy guarantee, cash recovered, or working-capital saving. Four weeks is a short evaluation period. Extending the time coverage, documenting the exact scoring definition and comparing simple payment-behaviour baselines would be necessary before relying on it operationally.

## Public evaluation reference

The [forecasting reference](https://github.com/placenciohid/Resume/blob/main/projects/forecasting/demo.py) shows rolling-origin evaluation, a seasonal baseline, and a prediction-level audit trail using a fictional production series. It is a methodological companion, not a reconstruction of the internal cash model.

```bash
python projects/forecasting/demo.py
```

The same evaluation discipline applies: retain what was known on each issue date, compare models over identical windows, and investigate error by horizon. For cash, invoice status, terms, currency and the actual receipt observation need explicit dates and definitions.

[Production forecasting](https://placenciohid.github.io/work/forecasting.html) · [Professional case](https://placenciohid.github.io/work/cash-forecasting.html)
