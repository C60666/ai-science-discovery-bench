# SciDiscoveryBench

**Benchmark for AI Scientific Discovery Process**

[Project website](https://c60666.github.io/ai-science-discovery-bench/) · [Interactive results](https://c60666.github.io/ai-science-discovery-bench/#results) · [Prompts](prompts/README.md) · [Scoring guide](docs/SCORER.md) · [Source papers](docs/site-assets/benchmark-papers.csv)

## Abstract

Can AI discover scientific questions worth investigating? Despite recent advances in AI-driven scientific discovery, systematically evaluating the quality of AI-generated research questions remains challenging, particularly across disciplines with different scientific objectives and validation methodologies.

We introduce **SciDiscoveryBench**, a cross-disciplinary benchmark for evaluating the ability of AI research systems to formulate meaningful and testable scientific questions. SciDiscoveryBench comprises 100 scientific papers evenly distributed across computer science, mathematics, physics, and chemistry, and evaluates 20 research harnesses and five generation models. Each system is tasked with identifying a research question that extends existing work and developing a corresponding validation plan. To enable systematic comparison, we establish a unified evaluation rubric consisting of 16 criteria across four dimensions: novelty, feasibility, scientific value, and research risk. We further assess the alignment of automated evaluation with peer-review evidence using an independent collection of 300 OpenReview submissions and 774 high-confidence reviews.

Our experiments reveal distinct trade-offs among research systems. No single generation model leads across all evaluation dimensions, while different harnesses operating with the same generation model can achieve comparable overall scores at substantially different generation costs. In the peer-review alignment analysis, automated and review-derived total scores differ by no more than one point on a ten-point scale for 91.8% of papers with complete paired scores, with stronger agreement in feasibility and scientific value than in novelty.

These findings highlight the limitations of evaluating scientific discovery systems through a single aggregate score. SciDiscoveryBench provides a unified, multidimensional evaluation framework for characterizing the scientific question discovery capabilities, cost-effectiveness, and evaluation reliability of AI research systems.

## Key findings

1. **Generation models have different strengths.** GPT-6.2 Sol leads in feasibility, while Gemini 4 Neon leads in novelty and scientific value.
2. **Generation cost and proposal quality vary across harnesses.** With the generation model held fixed, harnesses can receive similar overall scores at substantially different generation costs.
3. **Direct scores show alignment with peer-review evidence.** For 45 of the 49 submissions with complete paired scores, the direct and review-derived totals were within one point on a 0–10 scale.
4. **The overall score hides differences across dimensions.** In the original alignment analysis, feasibility and scientific value had higher within-one-point agreement than novelty. In a separate matched analysis, literature retrieval improved novelty agreement.

## How the benchmark works

![SciDiscoveryBench workflow and 16-criterion research question rubric](docs/site-assets/benchmark-workflow-detailed.webp)

1. **Sample source papers.** Use 100 arXiv papers, with 25 each from computer science, mathematics, physics, and chemistry. Provide a shared structured summary for each source paper.
2. **Generate proposals.** Each research harness produces a new question with a motivation, hypothesis or conjecture, validation plan, distinction from the source work, expected contribution, and assumptions and risks. The standardized runs use a shared JSON structure.
3. **Score the scientific content.** GPT-6.2 Sol scores the proposal without harness labels, generator labels, or internal ratings. Each of the four dimensions averages four equally weighted criteria on a 0–10 scale. The total is `0.30 N + 0.30 F + 0.30 V + 0.10 (10 − R)`.
4. **Check agreement with peer reviews.** On a separate OpenReview sample, compare direct scores with reference scores mapped from review passages about the same central question.

## Benchmark results

The table summarizes matched paper–harness pairs with valid scores across all five generation models. Four models used the standardized generation protocol. Qwen3.6-27B used an earlier generation protocol, with its proposals evaluated under the same rubric.

| Generation model | Overall ↑ | Novelty ↑ | Feasibility ↑ | Scientific value ↑ | Research risk ↓ |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6.2 Sol | **6.936** | 6.573 | **7.572** | 7.190 | **4.633** |
| Gemini 4 Neon | 6.649 | **7.030** | 6.436 | **7.295** | 5.710 |
| Claude Sonnet 5.5 | 6.267 | 6.748 | 5.791 | 7.223 | 6.565 |
| DeepSeek V4.1 Flash | 6.245 | 6.544 | 6.005 | 7.084 | 6.426 |
| Qwen3.6-27B | 5.635 | 5.844 | 5.360 | 6.535 | 6.851 |

[Harness scores and intervals](docs/site-assets/framework-means.csv) · [Criterion radar and discipline results](https://c60666.github.io/ai-science-discovery-bench/#results) · [Generation cost comparison](https://c60666.github.io/ai-science-discovery-bench/#efficiency)

## Peer-review alignment

The validation sample includes **300 OpenReview submissions**, 100 each from ICLR, ICML, and NeurIPS 2026. It covers four disciplines and includes 250 accepted and 50 rejected submissions. The analysis uses 774 official reviews with reviewer confidence of at least 4.

GPT-6.2 Sol maps relevant review passages to rubric scores and leaves unsupported criteria missing. A separate call scores the same central question from the title and abstract. The original analysis has 3,909 supported criterion-level reference scores and 49 complete reference totals. These references reflect how the model interpreted the reviewer comments.

### Literature retrieval

Both arms of the retrieval experiment score the same central question, title, and abstract with the same model and scoring prompt. The retrieval arm adds related work found through model-generated Crossref queries. Novelty agreement within ±1 point rose from **73.5% to 81.5%** across 162 paired submissions, a gain of **8.0 percentage points** (95% paired bootstrap interval **3.1 to 13.6**). Overall agreement was **89.8%** in both arms on 49 complete pairs.

[Project website alignment chart](https://c60666.github.io/ai-science-discovery-bench/#peer-review) · [Original alignment results](docs/site-assets/review-alignment.csv) · [Retrieval experiment data](docs/site-assets/retrieval-ablation.csv)

## Reproduce the evaluation

| Resource | Contents |
| --- | --- |
| [Generation prompt](prompts/research_task.txt) | Shared task, structured summary input, and seven-field proposal schema |
| [Direct scoring prompt](prompts/review_prompt.txt) | Full 16-criterion rubric, score anchors, and output format |
| [Reviewer mapping prompt](prompts/reviewer_comment_mapping.txt) | Evidence selection, reference scores, and rules for missing criteria |
| [Retrieval protocol](prompts/README.md#literature-retrieval-ablation) | Shared ablation prompt, Crossref tool schema, and publication-date filters |
| [Evaluator CLI guide](docs/SCORER.md) | Submission format, model configuration, and score export |

Run an offline input and prompt check with the synthetic example.

```bash
python -m asdbench.score --input examples/submissions.jsonl --output runs/example_prepared.jsonl --prepare-only
```

## Research harness sources

The two similarly named AI-Researcher systems are distinguished as **HKUDS** and **Stanford**. CycleResearcher's official code is hosted in the **Researcher** repository.

| System | Main affiliations | Paper | Repository |
| --- | --- | --- | --- |
| AI Scientist · Sakana | Sakana AI; University of Oxford; University of British Columbia; Vector Institute | [The AI Scientist: Towards Fully Automated Open-Ended Scientific Discovery](https://arxiv.org/abs/2408.06292) | [Code](https://github.com/SakanaAI/AI-Scientist) |
| ResearchAgent | KAIST; Microsoft Research; DeepAuto.ai | [ResearchAgent: Iterative Research Idea Generation over Scientific Literature with Large Language Models](https://arxiv.org/abs/2404.07738) | [Code](https://github.com/JinheonBaek/ResearchAgent) |
| IdeaScientist | Meta Reality Labs / FAIR; Carnegie Mellon University and collaborators | [IdeaScientist: Orchestrating Agents for Grounded Scientific Ideation](https://arxiv.org/abs/2610.04074) | [Code](https://github.com/jiarui-liu/IdeaScientist) |
| SciAgents | Massachusetts Institute of Technology; LAMM / Markus Buehler group | [SciAgents: Automating scientific discovery through multi-agent intelligent graph reasoning](https://arxiv.org/abs/2409.05556) | [Code](https://github.com/lamm-mit/SciAgentsDiscovery) |
| SciMON | University of Illinois Urbana-Champaign; Allen Institute for AI; Hebrew University of Jerusalem | [SciMON: Scientific Inspiration Machines Optimized for Novelty](https://arxiv.org/abs/2305.14259) | [Code](https://github.com/EagleW/Scientific-Inspiration-Machines-Optimized-for-Novelty) |
| InfAL | University of Virginia, Department of Computer Science | [InfAL: Inference Time Adversarial Learning for Improving Research Ideation](https://aclanthology.org/2025.findings-emnlp.667/) | [Code](https://github.com/amir-hassan25/InfAL) |
| IDEAgent | Nanyang Technological University; DeCLaRe Lab | [IDEAgent: Agentic Quality-Diversity Search for Research Idea Generation](https://arxiv.org/abs/2607.22375) | [Code](https://github.com/declare-lab/IDEAgent) |
| IRIS | TCS Research; Yale University | [IRIS: Interactive Research Ideation System for Accelerating Scientific Discovery](https://arxiv.org/abs/2504.16728) | [Code](https://github.com/Anikethh/IRIS-Interactive-Research-Ideation-System) |
| AI-Researcher · Stanford | Stanford University | [Can LLMs Generate Novel Research Ideas? A Large-Scale Human Study with 100+ NLP Researchers](https://arxiv.org/abs/2409.04109) | [Code](https://github.com/NoviScl/AI-Researcher) |
| EvoScientist | Huawei; Vrije Universiteit Amsterdam; Leiden University | [EvoScientist: Towards Multi-Agent Evolving AI Scientists for End-to-End Scientific Discovery](https://arxiv.org/abs/2603.08127) | [Code](https://github.com/EvoScientist/EvoScientist) |
| CoI-Agent | Alibaba DAMO Academy; Zhejiang University; University of Science and Technology of China | [Chain of Ideas: Revolutionizing Research Via Novel Idea Development with LLM Agents](https://arxiv.org/abs/2410.13185) | [Code](https://github.com/DAMO-NLP-SG/CoI-Agent) |
| DeepScientist | Westlake University; Yue Zhang and collaborators | [DeepScientist: Advancing Frontier-Pushing Scientific Findings Progressively](https://arxiv.org/abs/2509.26603) | [Code](https://github.com/ResearAI/DeepScientist) |
| CycleResearcher | Westlake University; Zhejiang University; William & Mary | [CycleResearcher: Improving Automated Research via Automated Review](https://arxiv.org/abs/2411.00816) | [Code](https://github.com/zhu-minjun/Researcher) |
| MOOSE | Nanyang Technological University; University of Texas at Dallas; Huazhong University of Science and Technology; Singapore University of Technology and Design | [Large Language Models for Automated Open-domain Scientific Hypotheses Discovery](https://arxiv.org/abs/2309.02726) | [Code](https://github.com/ZonglinY/MOOSE) |
| AutoResearchClaw | University of North Carolina at Chapel Hill; AIMING Lab and collaborators | [AutoResearchClaw: Self-Reinforcing Autonomous Research with Human-AI Collaboration](https://arxiv.org/abs/2605.20025) | [Code](https://github.com/aiming-lab/AutoResearchClaw) |
| DiscoveryRSI | PhAI Labs; Chinese University of Hong Kong; University of Michigan; National University of Singapore and collaborators | [DiscoveryRSI: Recursively Learning to Discover Valuable Hypotheses](https://arxiv.org/abs/2610.23839) | [Code](https://github.com/Gen-Verse/DiscoveryRSI) |
| Dr-Claw | Lehigh University; University of Illinois Chicago; University of Pennsylvania; University of Maryland; University of Notre Dame; University of British Columbia; OpenLAIR | [Dr. Claw: An AI Scientist Workspace for Vibe Research](https://arxiv.org/abs/2609.00365) | [Code](https://github.com/OpenLAIR/dr-claw) |
| NOVA | Westlake University; Zhejiang University; University of Electronic Science and Technology of China; China Life R&D Center; Carnegie Mellon University; Southeast University; University of Oxford | [Nova: An Iterative Planning and Search Approach to Enhance Novelty and Diversity of LLM Generated Ideas](https://arxiv.org/abs/2410.14255) | [Code](https://github.com/hflyzju/Nova) |
| AI-Researcher · HKUDS | University of Hong Kong; HKUDS / Chao Huang group | [AI-Researcher: Autonomous Scientific Innovation](https://arxiv.org/abs/2505.18705) | [Code](https://github.com/HKUDS/AI-Researcher) |
| SciPIP | Zhejiang University; Alibaba Cloud; Zhejiang University of Technology | [SciPIP: An LLM-based Scientific Paper Idea Proposer](https://arxiv.org/abs/2410.23166) | [Code](https://github.com/cheerss/SciPIP) |

Affiliations describe the original authorship and do not imply participation in or endorsement of this benchmark.

## License and notices

Original code, documentation, rubric, and project-authored compilation content are released under the **MIT License**. See [`LICENSE`](LICENSE) and [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

Original arXiv metadata, paper full texts, and third-party systems retain their own licenses. Citing a system's paper or repository does not relicense its implementation under MIT. The third-party notices explain the applicable boundaries.
