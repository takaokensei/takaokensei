# Cauã Vitor Figueredo Silva

I build search tools for legal documents and evaluate whether language models can support their answers with citations.

I study Electrical Engineering at UFRN in Natal, Brazil. As an undergraduate AI fellow on a joint UFRN, MPRN and FUNPEC project, I work on a Python API built with FastAPI and a Streamlit chat interface. Our service uses RabbitMQ to queue requests and LangGraph to coordinate processing.

**Open to internships and junior roles in applied AI, machine learning and NLP research.** I’m available for remote work in Brazil and for hybrid or on-site work in Natal, RN.

[LinkedIn](https://www.linkedin.com/in/caua-vitor/) · [Email](mailto:cauavitorfigueredo@gmail.com) · [Lattes CV](http://lattes.cnpq.br/6248557957222073)

## Selected projects

### [Jurix](https://github.com/takaokensei/jurix) · Legal search and retrieval-augmented generation

Which municipal law applied on a given date? For my undergraduate research at UFRN, I built a prototype that searches Natal’s legislation by topic and date. It combines keyword and vector search in PostgreSQL with pgvector, reranks the results and lets readers check citations against the original PDFs.

### [NewsLens](https://github.com/takaokensei/newslens-classifier) · Text classification

How much accuracy does a faster model give up? I tested an SVM with BERT and TF-IDF features on 315 news articles across six categories. Switching to TF-IDF cut cold start time from **2.23 s to 0.08 s**. Accuracy on the held-out set went from **100% to 96.8%**.

### [NLP clustering benchmark](https://github.com/takaokensei/nlp-clustering-benchmark) · Portuguese text embeddings

I compared TF-IDF and dense embeddings to see how well the clusters matched the topics of short texts in Portuguese. On the PT-6 dataset, BGE-M3 embeddings with K-Means achieved an **adjusted Rand index of 0.941**.

More work · [NewsGraph, a knowledge graph with Llama 3 and Neo4j](https://github.com/takaokensei/newsgraph) · [Neural regression with PyTorch and Optuna](https://github.com/takaokensei/ufrn-ele-neural-regression)

<details>
<summary>Code statistics</summary>

<!--LOC:START-->
| Language | Lines of code | Share | |
|---|--:|--:|---|
| Python | 142,166 | 38.6% | `████████░░░░░░░░░░░░` |
| TypeScript | 77,893 | 21.1% | `████░░░░░░░░░░░░░░░░` |
| Kotlin | 61,965 | 16.8% | `███░░░░░░░░░░░░░░░░░` |
| JavaScript | 40,752 | 11.1% | `██░░░░░░░░░░░░░░░░░░` |
| CSS | 10,925 | 3.0% | `█░░░░░░░░░░░░░░░░░░░` |
| HTML | 7,790 | 2.1% | `░░░░░░░░░░░░░░░░░░░░` |
| Java | 7,089 | 1.9% | `░░░░░░░░░░░░░░░░░░░░` |
| Rust | 5,362 | 1.5% | `░░░░░░░░░░░░░░░░░░░░` |
| Other | 14,814 | 4.0% | `█░░░░░░░░░░░░░░░░░░░` |
| **Total** | **368,756** | 100% | |

<sub>31 public + private repositories (forks excluded) · generated and vendored files ignored · updated 2026-12-07 (UTC)</sub>
<!--LOC:END-->

</details>
