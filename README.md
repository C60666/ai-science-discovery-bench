# SciDiscoveryBench: Benchmark for AI Scientific Discovery Process

**A cross-disciplinary benchmark for generating new, testable research questions from source papers.**

[Project page](https://c60666.github.io/ai-science-discovery-bench/) · [Results](#results) · [Method](#method) · [Prompts](prompts/README.md) · [Peer-review alignment](#peer-review-alignment) · [System sources](#system-sources)

## What we did

We evaluated **20 research harnesses** and **five generation models** on **100 source papers**, with 25 each from computer science, mathematics, physics, and chemistry. Each harness starts from a structured paper summary and submits a question, a hypothesis or conjecture, and a validation plan. The standardized runs use a shared task and final JSON structure. GPT-6.2 Sol scores the proposals without harness labels or generator metadata.

## Results

The table summarizes matched paper–harness pairs with valid scores for all five generators. Scores range from 0 to 10. Four generators used the standardized task and schema. Qwen3.6-27B used an earlier generation protocol, and its outputs were scored with the same rubric.

| Generation model | Overall ↑ | Novelty ↑ | Feasibility ↑ | Scientific value ↑ | Research risk ↓ |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT-6.2 Sol | **6.936** | 6.573 | **7.572** | 7.190 | **4.633** |
| Gemini 4 Neon | 6.649 | **7.030** | 6.436 | **7.295** | 5.710 |
| Claude Sonnet 5.5 | 6.267 | 6.748 | 5.791 | 7.223 | 6.565 |
| DeepSeek V4.1 Flash | 6.245 | 6.544 | 6.005 | 7.084 | 6.426 |
| Qwen3.6-27B | 5.635 | 5.844 | 5.360 | 6.535 | 6.851 |

GPT-6.2 Sol leads overall. Gemini has the highest novelty and scientific value scores. Within GPT-6.2 Sol, SciMON scores 7.014 for about $0.27 per 100 proposals. The website includes the 20-harness score matrix, 16-criterion radar chart, and cost–score plot.

[Harness scores and intervals](docs/site-assets/framework-means.csv) · [GPT generation costs](docs/site-assets/gpt-framework-costs.csv)

## Method

The evaluator uses 16 criteria organized into four dimensions. Each dimension averages its four criteria.

| Dimension | Overall weight |
| --- | ---: |
| Novelty | 30% |
| Feasibility | 30% |
| Scientific value | 30% |
| Research risk | 10% |

The total is `0.30 N + 0.30 F + 0.30 V + 0.10 (10 − R)` and is computed before rounding the dimension scores. The [100-paper index](docs/site-assets/benchmark-papers.csv) lists the benchmark source set. The [prompt directory](prompts/README.md) documents the shared generation template, the scoring rubric, reviewer-comment mapping, and the retrieval experiment. The [evaluator CLI guide](docs/SCORER.md) covers inputs, endpoint configuration, and score export.

## Peer-review alignment

On a separate sample of 300 OpenReview submissions, with 100 each from ICLR, ICML, and NeurIPS 2026, GPT-6.2 Sol mapped 774 official reviews with confidence of at least 4 to the rubric. The mapping yielded 3,909 of 4,800 possible criterion scores and 49 complete reference totals. Direct scores from the same model were within one point of the review-derived scores for **72.8% of novelty pairs** (162 papers), **81.7% of scientific-value pairs** (120 papers), and **91.8% of overall-score pairs** (49 papers). The reference scores reflect the model’s interpretation of reviewer comments.

[Original direct-scoring agreement](docs/site-assets/review-alignment.csv)

### Literature retrieval ablation

Both arms score the same central question, title, and abstract with the same GPT-6.2 Sol template and reviewer-derived reference. The retrieval arm adds Crossref results obtained from one or two model-generated queries. On the 162 paired novelty scores, agreement within ±1 point rose from **73.5% to 81.5%**. The gain was **8.0 percentage points** (95% paired bootstrap interval **3.1 to 13.6**). Overall agreement was **89.8%** in both arms on the 49 complete pairs. The no-retrieval arm here is a rerun under the shared ablation prompt.

[Retrieval-ablation aggregates](docs/site-assets/retrieval-ablation.csv) · [Prompt and tool protocol](prompts/README.md#literature-retrieval-ablation)

## System sources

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
