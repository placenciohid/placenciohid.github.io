---
project_id: knowledge-search
layout: post
project_action:
  label: "Try the search demo"
  url: "/demos/evidence-search.html"
case_study: true
title: "Making technical knowledge searchable"
description: "The decisions behind a search platform spanning 300,000+ documents."
summary: "The decisions behind a search platform spanning 300,000+ documents."
case_overview:
  problem: "Finding information across technical documents"
  contribution: "Document extraction, hybrid retrieval and source traceability"
  outcome: "300,000+ documents searchable; four adopting teams"
  status: "Platform delivered and adopted"
---

At Rio Tinto’s Borates Digital team, I engineered a knowledge-search platform covering **300,000+ documents**, adopted by **four teams**. It brought document extraction and hybrid retrieval together so users could locate relevant technical information and check its source.

My work connected vision-language document extraction, indexing and retrieval. Keeping document and page references with the extracted text was a practical requirement: finding a passage is useful only if the person using it can return to the original evidence.

## From files to usable evidence

Searching a document collection involves more than placing text in a vector index. Scanned pages need extraction; technical identifiers need exact matching; users may describe a concept differently from the wording in a manual. A result also has to retain its document identity so the person using it can check the original context.

The professional implementation brought extraction, indexing, and retrieval together. Its 300,000-document scale and four-team adoption describe the delivered platform. The independent implementation here opens up a smaller part of that design: how passages are represented, ranked, combined, and returned with evidence.

## Making extracted pages usable for search

The original preprocessing work treated a document as more than one block of text. It processed PDF pages with source-media identifiers, filenames and page numbers. A vision-extraction path supplied successful text extractions to an embedding transform, which retained the source reference and page alongside the vector representation. That gave downstream retrieval a way to identify the originating page.

These are different problems from ranking: a good retriever cannot recover a page that was never extracted successfully, and a useful answer still needs enough source information for a person to check it. The preprocessing implementations reviewed here are part of the project’s development history; the public benchmark below evaluates retrieval separately.

## A page-ingestion contract with visible exceptions

The independent [ingestion companion](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/ingestion.py) starts from already-extracted fictional pages. It does not perform OCR or call an embedding service. Instead, it tests the boundary between extraction and an index: provenance must exist, text must be nonempty, a vector must have the expected finite shape, and the page must belong to an active revision.

| Eight fictional input rows | Rows | Treatment |
| --- | ---: | --- |
| Valid active pages | 2 | Ready for indexing with document, revision, page and source |
| Failed extraction | 1 | Quarantine |
| Empty extracted text | 1 | Quarantine |
| Missing provenance | 1 | Quarantine |
| Invalid embedding | 1 | Quarantine |
| Duplicate page | 1 | Quarantine |
| Superseded revision | 1 | Quarantine |

Every input is accounted for: **two index-ready pages and six visible exceptions**. Reprocessing the same page preserves its public-example identity; changing its revision changes that identity. This explicit quarantine is a control demonstrated by the companion, not a claim that every development version of the original pipeline implemented the same queue.

```bash
python projects/knowledge-search/ingestion.py
python -m unittest discover -s tests -p test_reporting_and_ingestion.py -v
```

[Ingestion source](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/ingestion.py) · [Complete manifest](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/ingestion-results.json) · [Provenance and exception tests](https://github.com/placenciohid/Resume/blob/main/tests/test_reporting_and_ingestion.py)

## Evaluation on a public document collection

The larger companion evaluates **5,183 scientific abstracts against all 300 queries in the published BEIR SciFact test split**. Its relevance labels were supplied by the dataset authors. This provides a more demanding retrieval task than the six-document mechanics example below.

The three methods use the same full document collection: BM25, word TF-IDF with unigrams/bigrams, and reciprocal rank fusion of their top 100 results. The BM25 parameters (k1 = 1.5, b = 0.75) and fusion constant (60) are fixed. Test labels are used only for scoring, with no parameter search. The 809 train queries remain separate; only train queries supply the browser example.

| Method | Recall@10 | MRR@10 | nDCG@10 |
| --- | ---: | ---: | ---: |
| BM25 | 77.81% | 0.6352 | 0.6663 |
| Word TF-IDF | 72.98% | 0.5326 | 0.5759 |
| Rank fusion | 76.96% | 0.5718 | 0.6150 |

![Measured ranking quality for the three fixed retrieval methods](/assets/images/results/scifact-retrieval.png)

Recall@10 measures how much of the labelled relevant evidence appears in the first ten results. MRR@10 rewards putting a relevant source near the top; nDCG@10 also accounts for rank and multiple relevant sources.

**Fusion did not improve the BM25 baseline under these settings.** The two lexical indexes overlap in what they recognise; adding their ranks can move a strong keyword result down. I would keep the simpler baseline while investigating where a semantic retriever provides genuinely different evidence. This experiment does not evaluate semantic embeddings, OCR, generated answers or the internal Rio Tinto platform.

### Where the methods disagree

The average is only part of the result. These are the first query IDs, in sorted order, where each method ranks the labelled evidence better than the other; they were not chosen to imply a universal winner.

| Query | BM25 first relevant rank | Fusion first relevant rank |
| --- | ---: | ---: |
| Synaptic activity enhances local release of brain derived neurotrophic factor from postsynaptic dendrites. (ID 1121) | 2 | 3 |
| Replacement of histone H2A with H2A.Z slows gene activation in yeasts by stabilizing +1 nucleosomes. (ID 1041) | 5 | 4 |

These comparisons motivate inspecting the individual rankings. A method can recover a difficult query while still lowering overall ranking quality. The saved results include all 300 queries, including misses.

Every test query retains its labels, top-ten rankings and individual metrics. The report includes the actual input hashes and package versions, so a reviewer can reproduce a failure rather than rely on an average score. The browser demonstration is a separately curated 200-document excerpt and should not be scored as the full benchmark.

**[Try the interactive search](https://placenciohid.github.io/demos/evidence-search.html)** · [Evaluation source](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/evaluate.py) · [All per-query results](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/benchmark-results.json) · [Dataset and license](https://github.com/placenciohid/Resume/tree/main/data/public/scifact)

```bash
python -m pip install -r requirements-analysis.txt
python projects/knowledge-search/evaluate.py
```

The scientific-document domain supplies independent relevance labels; it does not establish performance on mining manuals. Retrieval also does not determine whether an abstract supports or refutes a claim. Source: [Wadden et al., SciFact](https://arxiv.org/abs/2004.14974); [Thakur et al., BEIR](https://arxiv.org/abs/2104.08663). Dataset and excerpt: CC BY-SA 4.0.

## A compact reference for the retrieval mechanics

[demo.py](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/demo.py) searches six fictional technical and commercial documents. Each chunk carries a stable document ID, chunk ID, title, excerpt, and source path. Those fields survive every ranking step.

| Stage | Implementation | Reason for the choice |
| --- | --- | --- |
| Chunking | Word windows with overlap | Keep excerpts manageable while retaining context near a boundary |
| Exact retrieval | BM25 | Reward distinctive query terms without letting long documents dominate |
| Second retrieval view | Character-trigram TF-IDF and cosine similarity | Add a view of surface-form similarity without a model download |
| Combination | Reciprocal rank fusion | Combine ranks rather than incomparable raw scores |
| Reranking | Query-token coverage | Make the final preference inspectable |
| Response | Source excerpt and reference | Let a reader verify what was retrieved |

The character-vector index is lexical; it is not a semantic embedding model. It makes the fusion mechanics portable while keeping the professional platform's semantic-retrieval work distinct.

### Why rank fusion helps

A BM25 score and a cosine similarity do not share a scale. Simply adding them lets their numerical ranges determine the result. Reciprocal rank fusion instead adds `1 / (60 + rank)` from each ranking. [Cormack, Clarke, and Büttcher's original paper](https://cormack.uwaterloo.ca/cormack/cormacksigir09-rrf.pdf) describes the method.

```python
for values in (lexical, vector):
    for rank, index in enumerate(
        sorted(range(len(corpus)), key=lambda i: values[i], reverse=True), 1
    ):
        if values[index] > 0:
            fused[index] += 1 / (60 + rank)
```

The reranker then adds a simple coverage signal. This is deliberately easy to inspect; a learned reranker would require its own evaluation data, latency budget, and failure analysis.

## What the example returns

For `remittance fully cleared invoice`, the top source explains that all invoice references must match and the payment difference must fall within tolerance. The response includes `synthetic/remittance.txt`, rather than an unsupported generated answer. A query with no token evidence returns an empty result.

Five hand-written regression queries retrieve their expected top-ranked documents in the saved run. These queries were written alongside this six-document corpus, so **5/5 is a regression result**, not an independent retrieval-quality benchmark. [results.json](https://github.com/placenciohid/Resume/blob/main/projects/knowledge-search/results.json) contains the queries, expected sources, actual top sources, and an example ranked evidence list.

## The engineering tradeoffs

Chunk size trades context against retrieval precision. Overlap can recover a passage cut at a boundary but also produces near-duplicate results. Exact identifiers often favor keyword search; paraphrases favor semantic representations. Fusing both approaches is useful only if the final result is evaluated against questions representative of actual users.

For a larger deployment, I would evaluate source recall and ranking quality on held-out questions, inspect failures by document type, and measure extraction failures separately from retrieval failures. Access filters must apply before restricted passages enter the retrieval context. Versioned document identities also matter: a highly relevant superseded procedure can still be the wrong answer.

<details id="implementation" class="technical-detail" markdown="1">
<summary>Run and inspect the implementation <span>Source, results & reproduction</span></summary>

## Reproduce

```bash
python projects/knowledge-search/demo.py
python -m unittest discover -s tests -v
```

Python 3.10+, standard library only. The [fictional source documents](https://github.com/placenciohid/Resume/tree/main/projects/knowledge-search/synthetic) are included. Tests verify source-text fidelity, expected-source retrieval, and empty/no-evidence behavior. The professional case demonstrates delivery and adoption; this companion demonstrates the retrieval decisions a reviewer can inspect and run.

</details>
