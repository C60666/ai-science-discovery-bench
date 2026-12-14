# SciDiscoveryBench prompts

These templates correspond to the benchmark and evaluator validation experiments described in the paper.

| Template | Input | Use |
| --- | --- | --- |
| [Shared generation task](research_task.txt) | Structured source-paper summary | Replace `{{structured_summary}}` with the summary. Return one proposal under the final JSON structure in the template. Harnesses use their own intermediate steps. |
| [Direct scoring and 16-criterion rubric](review_prompt.txt) | Proposal or central question with context | Replace `{{RESEARCH_QUESTION}}` with the scientific material, or pass it separately to the [scoring CLI](../docs/SCORER.md). Omit harness and generator labels and internal scores. |
| [Reviewer-comment mapping](reviewer_comment_mapping.txt) | Paper ID, title, abstract, and numbered review passages | Identify the central question, cite eligible passages, and map them to criterion-level reference scores. Keep unsupported criteria as `null`. |
| [Ablation scoring prompt](literature_scoring.txt) and [search tool definition](search_papers.tool.json) | The same central question, title, and abstract in both arms | Use the shared system prompt in both arms. In the retrieval arm, run the search tool before scoring. |

## Direct scoring and reference mapping

The 16 criteria are divided into novelty (N1–N4), feasibility (F1–F4), scientific value (V1–V4), and research risk (R1–R4). Each dimension is an equal-weight mean of its four criteria. The total uses the unrounded dimension scores as `0.30 N + 0.30 F + 0.30 V + 0.10 (10 − R)`. All reported scores are on a 0–10 scale. A missing item leaves its dimension and the total missing.

In the original OpenReview experiment, GPT-6.2 Sol reads the title, abstract, and numbered review passages in the mapping call. Reference scores require review evidence linked to the central question or its investigative route. A separate direct call receives the central question verbatim and the title and abstract. It uses the direct-scoring template without the material placeholder and has no access to the reviews or reference scores. A comparison includes a paper only when both scores exist for that outcome.

## Literature retrieval ablation

Both arms use the same fixed central question, title, abstract, scoring model, output schema, and review-derived reference. The user message provides the question as `Title` and the paper title and abstract as `Motivation`. The no-retrieval arm scores that input directly.

The retrieval arm first requires one `search_papers` tool call. The model selects one or two scholarly queries. The client searches Crossref, removes duplicate candidates and exact or near matches to the source title, and applies exclusive submission-date cutoffs (ICLR 2026: 2025-09-24, ICML 2026: 2026-01-28, NeurIPS 2026: 2026-05-06). For the two pilot papers with earlier verified preprints, the preprint date sets the cutoff. The tool returns candidate titles, dates, identifiers, and abstract excerpts when available. The final call uses this evidence to score all 16 criteria. The [ablation CSV](../docs/site-assets/retrieval-ablation.csv) reports matched-pair aggregates. The scoring CLI runs direct assessment. The tool definition and protocol describe the additional retrieval step used in the experiment.
