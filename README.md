<div align="center">
  <a href="https://takaokensei.github.io/takaokensei/?lang=en"><img width="100%" src="./assets/profile.svg" alt="Cauã Vitor — Applied AI, Machine Learning and NLP | Open portfolio" /></a>
  <br/><br/>
  <a href="https://www.linkedin.com/in/caua-vitor/"><img src="./assets/linkedin.svg" alt="LinkedIn" /></a>
  <a href="mailto:cauavitorfigueredo@gmail.com"><img src="./assets/email.svg" alt="Email" /></a>
  <a href="http://lattes.cnpq.br/6248557957222073"><img src="./assets/lattes.svg" alt="Lattes CV" /></a>
</div>

<p align="center">
  <strong>Open to internships and junior roles in applied AI, machine learning and NLP research.</strong><br/>
  Remote in Brazil · Hybrid or on-site in Natal, RN<br/>
  <strong><a href="https://takaokensei.github.io/takaokensei/?lang=en">Explore my portfolio ↗</a> · <a href="./docs/assets/caua-vitor-en.pdf">English résumé ↗</a></strong>
</p>

I study Electrical Engineering at **UFRN** and hold an undergraduate AI research fellowship on a joint project with **MPRN** and **FUNPEC**. I co-develop a Python API for legal document processing with **FastAPI**, **RabbitMQ** and **LangGraph**, and contribute to a **Streamlit** chat interface.

My research focuses on **retrieval-augmented generation (RAG)** and **LLM evaluation**. I check whether the passages cited by a language model actually support its answers.

## Selected projects

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/takaokensei/jurix"><img width="100%" src="./assets/jurix.svg" alt="Retrieving and checking a legal citation" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/jurix">Jurix</a></strong> · Legal search
      <p>For my <b>PIBIC research at UFRN</b>, I built a tool to find which laws applied in Natal on a given date and verify citations in the original PDFs.</p>
      <sub>RAG · PostgreSQL · pgvector</sub><p><a href="https://takaokensei.github.io/takaokensei/?lang=en#jurix">Try the legal search demo</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/takaokensei/newslens-classifier"><img width="100%" src="./assets/newslens.svg" alt="Loading and first prediction times for BERT and TF-IDF" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/newslens-classifier">NewsLens</a></strong> · Text classification
      <p>On 63 held-out articles, BERT + SVM scored 100% accuracy and TF-IDF + SVM 96.8%. Loading and prediction averaged <b>2.23 s and 0.08 s</b> over five runs, with BERT cached after the first run.</p>
      <sub>SVM · scikit-learn · FastAPI</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/takaokensei/nlp-clustering-benchmark"><img width="100%" src="./assets/clustering.svg" alt="Illustration of six distinct topic clusters" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/nlp-clustering-benchmark">NLP Clustering</a></strong> · Embeddings
      <p>I grouped short Portuguese texts by topic. On PT-6, BGE-M3 with K-Means reached an <b>adjusted Rand index of 0.941</b>.</p>
      <sub>BGE-M3 · K-Means · TF-IDF</sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/takaokensei/newsgraph"><img width="100%" src="./assets/newsgraph.svg" alt="A news article connected to people and places" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/newsgraph">NewsGraph</a></strong> · Knowledge graphs
      <p>I ran <b>Llama 3 locally</b> to identify people, places and organizations in news stories, then mapped their connections in Neo4j.</p>
      <sub>Llama 3 · Neo4j · Python</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>More projects</b> · Multi-agent systems and visualization</summary>

- [VerbaFlow](https://github.com/takaokensei/VerbaFlow) · Multi-agent workflows with CrewAI
- [News Clustering + LLM](https://github.com/takaokensei/news-clustering-llm) · Topic discovery and automatic labels for Portuguese news
- [IntraSOM Kohonen](https://github.com/takaokensei/intrasom-kohonen) · Interactive React dashboard for self-organizing maps

</details>

## Open source

Selected public contributions to AI and data tooling. Links show the latest review status.

| Project | Contribution | Status |
|---|---|---|
| [Apache PyIceberg #4977](https://github.com/apache/iceberg-python/pull/4977) · [#4978](https://github.com/apache/iceberg-python/pull/4978) | Fixed filters and reads that failed on tables with UUID columns, with regression tests | Merged |
| [Apache Otava #221](https://github.com/apache/otava/pull/221) · [#222](https://github.com/apache/otava/pull/222) | Fixed JSON imports with missing attributes and log reports that changed version numbers, with regression tests | Merged |
| [OSEL #108](https://github.com/orridian/osel/pull/108) · [Diff and tests](https://github.com/orridian/osel/pull/108/files) | Added CSV export of per-example evaluation scores, with CLI tests | Merged |
| [Apple Design Skill #14](https://github.com/dickwu/apple-design-skill/pull/14) | Added web design tokens and automated contrast checks | Merged |
| [Apache Ossie #747](https://github.com/apache/ossie-converters/pull/747) · [#755](https://github.com/apache/ossie-converters/pull/755) · [#757](https://github.com/apache/ossie-converters/pull/757) · [All 8 PRs](https://github.com/apache/ossie-converters/pulls?q=is%3Apr+author%3Atakaokensei) | Proposed fixes for formulas that changed meaning when converted between Sigma, dbt, Tableau and SQL, with regression tests | Open |
| [TanStack AI #2598](https://github.com/TanStack/ai/pull/2598) · [Diff and tests](https://github.com/TanStack/ai/pull/2598/files) | Proposed a fix for tool-call batches during transcript replay, with unit and end-to-end tests | Open |
| [Pydantic AI #19196](https://github.com/pydantic/pydantic-ai/pull/19196) · [Diff and tests](https://github.com/pydantic/pydantic-ai/pull/19196/files) | Proposed cancellation handling for background session scans, with a regression test | Draft |

<details>
<summary><b>Technologies</b></summary>


<p align="center">
  <b>AI &amp; data</b><br/>
  <img alt="Python" src="https://img.shields.io/badge/Python-286097?style=flat-square&logo=python&logoColor=white" />
  <img alt="PyTorch" src="https://img.shields.io/badge/PyTorch-C53520?style=flat-square&logo=pytorch&logoColor=white" />
  <img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-A84B09?style=flat-square&logo=scikitlearn&logoColor=white" />
  <img alt="Transformers" src="https://img.shields.io/badge/Transformers-6D4D0D?style=flat-square&logo=huggingface&logoColor=white" />
  <img alt="pandas" src="https://img.shields.io/badge/pandas-40308B?style=flat-square&logo=pandas&logoColor=white" />
  <img alt="NumPy" src="https://img.shields.io/badge/NumPy-28548A?style=flat-square&logo=numpy&logoColor=white" />
</p>

<p align="center">
  <b>Search &amp; services</b><br/>
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-345D94?style=flat-square&logo=postgresql&logoColor=white" />
  <img alt="pgvector" src="https://img.shields.io/badge/pgvector-164C74?style=flat-square" />
  <img alt="Elasticsearch" src="https://img.shields.io/badge/Elasticsearch-006D70?style=flat-square&logo=elasticsearch&logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-007166?style=flat-square&logo=fastapi&logoColor=white" />
  <img alt="LangGraph" src="https://img.shields.io/badge/LangGraph-20454C?style=flat-square&logo=langgraph&logoColor=white" />
  <img alt="RabbitMQ" src="https://img.shields.io/badge/RabbitMQ-AC4207?style=flat-square&logo=rabbitmq&logoColor=white" />
</p>

<p align="center">
  <b>Apps &amp; tools</b><br/>
  <img alt="Django" src="https://img.shields.io/badge/Django-0A4B36?style=flat-square&logo=django&logoColor=white" />
  <img alt="Streamlit" src="https://img.shields.io/badge/Streamlit-B62A46?style=flat-square&logo=streamlit&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-15556F?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-2466A6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-155CBE?style=flat-square&logo=docker&logoColor=white" />
  <img alt="Git" src="https://img.shields.io/badge/Git-B73821?style=flat-square&logo=git&logoColor=white" />
</p>

</details>

<details>
<summary><b>GitHub activity</b></summary>


<div align="center">
  <img width="335" src="https://readme-stats-mocha-xi.vercel.app/api?username=takaokensei&show_icons=true&theme=tokyonight&hide_border=true&bg_color=0C1629&title_color=80DEEB&icon_color=80DEEB&text_color=D4E2FA&include_all_commits=true&count_private=true&border_radius=13&disable_animations=true&hide_rank=true&custom_title=GitHub%20activity&v=2" alt="GitHub activity for takaokensei" />
  <img width="339" src="https://readme-stats-mocha-xi.vercel.app/api/top-langs/?username=takaokensei&layout=compact&theme=tokyonight&hide_border=true&bg_color=0C1629&title_color=80DEEB&text_color=D4E2FA&icon_color=80DEEB&hide=jupyter%20notebook&langs_count=8&border_radius=13&disable_animations=true&custom_title=Languages&v=2" alt="Most used languages across GitHub repositories" />
</div>

<details>
<summary>Lines of code by language · Updated weekly</summary>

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
</details>

---

<p align="center">
  <strong>Interested in my work?</strong><br/>
  <a href="mailto:cauavitorfigueredo@gmail.com">cauavitorfigueredo@gmail.com</a> · <a href="https://www.linkedin.com/in/caua-vitor/">LinkedIn</a>
</p>
