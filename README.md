<div align="center">
  <a href="https://takaokensei.github.io/takaokensei/?lang=en"><img width="100%" src="./assets/profile.svg" alt="Cauã Vitor — Applied AI, Machine Learning and NLP | Open portfolio" /></a>
  <br/><br/>
  <a href="https://www.linkedin.com/in/caua-vitor/"><img src="./assets/linkedin.svg" alt="LinkedIn" /></a>
  <a href="mailto:cauavitorfigueredo@gmail.com"><img src="./assets/email.svg" alt="Email" /></a>
  <a href="http://lattes.cnpq.br/6248557957222073"><img src="./assets/lattes.svg" alt="Lattes CV" /></a>
</div>

<p align="center">
  <em>I check whether the passages cited by a language model actually support its answers.</em><br/><br/>
  <strong>Open to internships and junior roles in applied AI, machine learning and NLP research.</strong><br/>
  Remote in Brazil · Hybrid or on-site in Natal, RN<br/>
  <strong><a href="https://takaokensei.github.io/takaokensei/?lang=en">Explore my portfolio ↗</a> · <a href="./docs/assets/caua-vitor-en.pdf">English résumé ↗</a></strong>
</p>

I study Electrical Engineering at **UFRN** and hold an undergraduate AI research fellowship on a joint project with **MPRN** and **FUNPEC**. I co-develop a Python API for legal document processing with **FastAPI**, **RabbitMQ** and **LangGraph**, and contribute to a **Streamlit** chat interface. My research focuses on **retrieval-augmented generation (RAG)** and **LLM evaluation**.

**Microsoft Applied Skills:** [Generative AI chat app with the Foundry SDK](https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/1BE4248754E74B2?sharingId=1954F9B72031E83F) · [AI agents in Microsoft Foundry](https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/64B5EA08A62F97C3?sharingId=1954F9B72031E83F) · [AI solutions with Azure Database for PostgreSQL](https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/40F0B22933ECB8F7?sharingId=1954F9B72031E83F)

## Open source

<!--OSS:START-->
**107 pull requests merged into 16 projects I don’t own**, six of them at Apache.

| Project | Merged | What I did |
|---|:-:|---|
| **[Pointblank](https://github.com/posit-dev/pointblank/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 38 | Fixed table comparisons that failed on pandas nullable and Arrow columns when a key was null or repeated, with tests |
| **[Great Docs](https://github.com/posit-dev/great-docs/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 22 | Fixed table previews that changed the values of pandas columns, and the conversion of RST docstrings, which lost links and split code blocks, with tests |
| **[SQLFluff](https://github.com/sqlfluff/sqlfluff/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 8 | Fixed the parsing of lambdas with several parameters in the DuckDB dialect, with tests |
| **[Apache PyIceberg](https://github.com/apache/iceberg-python/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 7 | Fixed filters and reads that failed on UUID columns, and errors after a partition field was removed or its name reused, with regression tests |
| **[Apache Ossie](https://github.com/apache/ossie-converters/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 6 | Fixed errors when converting data models between BI tools, with regression tests |
| **[Apache Otava](https://github.com/apache/otava/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 5 | Fixed JSON imports with missing attributes, reports that changed version numbers, and crashes on unknown or numeric metric names |
| **[Apple Design Skill](https://github.com/dickwu/apple-design-skill/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 4 | Added web design tokens, automated contrast checks and a review mode for touch on a Mac |
| **[TanStack AI](https://github.com/TanStack/ai/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 3 | Fixed tool-call batches during transcript replay, with unit and end-to-end tests |
| **[dbt-duckdb](https://github.com/duckdb/dbt-duckdb/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Fixed date functions whose result changed with the spelling of the date part, and sources with parentheses in the file path, with tests |
| **[OSEL](https://github.com/orridian/osel/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Added CSV export of per-example evaluation scores and documented the built-in metrics |
| **[Great Tables](https://github.com/posit-dev/great-tables/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Fixed the LaTeX output, which misplaced line breaks inside cells and lost the asterisk at the start of a row, with tests |
| **[delta-rs](https://github.com/delta-io/delta-rs/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Fixed filters with binary, decimal and non-finite values, which raised errors or matched no rows, with tests |
| **[hamilton](https://github.com/apache/hamilton/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Keep keyword-only defaults in create_temporary_module; Handle a missing mean or standard deviation in the default validators |
| **[sedona-db](https://github.com/apache/sedona-db/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei)** | 2 | Match exact column names in drop() and unnest(); Reject an invalid SRID in ST_GeomFromEWKT |
| **[Ibis](https://github.com/ibis-project/ibis/pull/12282)** | 1 | Kept PyArrow data intact when creating in-memory tables |
| **[arrow-rs](https://github.com/apache/arrow-rs/pull/12932)** | 1 | Read sliced run-end encoded arrays from their offset in cast_to_variant |
<!--OSS:END-->

## Selected projects

<a href="https://github.com/takaokensei/jurix"><img width="100%" src="./assets/jurix.svg" alt="Article 259, page 59, with the matching passage highlighted in Portuguese" /></a>

**[Jurix](https://github.com/takaokensei/jurix)** · Legal search

For my **PIBIC research at UFRN**, I built a tool to find which laws applied in Natal on a given date and verify citations in the original PDFs.

<sub>RAG · PostgreSQL · pgvector</sub> · **[Try the legal search demo ↗](https://takaokensei.github.io/takaokensei/?lang=en#jurix)**

<table>
  <tr>
    <td width="33%" valign="top">
      <a href="https://github.com/takaokensei/newslens-classifier"><img width="100%" src="./assets/newslens.svg" alt="Loading and first prediction times for BERT and TF-IDF" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/newslens-classifier">NewsLens</a></strong> · Text classification
      <p>TF-IDF + SVM got 96.8% of 63 held-out articles right and was <b>about 28 times faster</b> than BERT + SVM, which got all 63.</p>
      <sub>BERT · SVM · scikit-learn</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://github.com/takaokensei/nlp-clustering-benchmark"><img width="100%" src="./assets/clustering.svg" alt="Scores of 48 combinations. BGE-M3 with K-Means wins in Portuguese and GTE with GMM wins in English" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/nlp-clustering-benchmark">NLP Clustering</a></strong> · Embeddings
      <p>I grouped short Portuguese texts by topic. On PT-6, BGE-M3 with K-Means reached an <b>adjusted Rand index of 0.941</b>.</p>
      <sub>BGE-M3 · K-Means · TF-IDF</sub>
    </td>
    <td width="33%" valign="top">
      <a href="https://github.com/takaokensei/newsgraph"><img width="100%" src="./assets/newsgraph.svg" alt="São Paulo connects an article on Brazilian startups to one on the automotive industry" /></a>
      <br/><br/>
      <strong><a href="https://github.com/takaokensei/newsgraph">NewsGraph</a></strong> · Knowledge graphs
      <p>I ran <b>Llama 3 locally</b> to identify people, places and organizations in news stories, then mapped their connections in Neo4j.</p>
      <sub>Llama 3 · Neo4j · Python</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>More projects</b> · Agents and visualization</summary>

- [Research agent](https://huggingface.co/spaces/takaokensei/Research-Agent-Agents-Course) · Open-model agent that scored 55% (11/20) on the Hugging Face Agents Course final, a set of GAIA questions; built with AI assistance ([what failed and why](https://huggingface.co/spaces/takaokensei/Research-Agent-Agents-Course/blob/main/ESTUDO_DE_CASO.md))
- [VerbaFlow](https://github.com/takaokensei/VerbaFlow) · Multi-agent workflows with CrewAI
- [News Clustering + LLM](https://github.com/takaokensei/news-clustering-llm) · Topic discovery and automatic labels for Portuguese news
- [IntraSOM Kohonen](https://github.com/takaokensei/intrasom-kohonen) · Interactive React dashboard for self-organizing maps

</details>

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

</details>

<details>
<summary>Lines of code by language · Updated weekly</summary>

<!--LOC:START-->
| Language | Lines of code | Share | |
|---|--:|--:|---|
| Python | 226,243 | 28.2% | `██████░░░░░░░░░░░░░░` |
| TypeScript | 187,534 | 23.4% | `█████░░░░░░░░░░░░░░░` |
| Kotlin | 126,979 | 15.8% | `███░░░░░░░░░░░░░░░░░` |
| GLSL | 89,356 | 11.1% | `██░░░░░░░░░░░░░░░░░░` |
| JavaScript | 84,580 | 10.5% | `██░░░░░░░░░░░░░░░░░░` |
| Java | 31,437 | 3.9% | `█░░░░░░░░░░░░░░░░░░░` |
| CSS | 16,291 | 2.0% | `░░░░░░░░░░░░░░░░░░░░` |
| HTML | 11,493 | 1.4% | `░░░░░░░░░░░░░░░░░░░░` |
| Other | 28,178 | 3.5% | `█░░░░░░░░░░░░░░░░░░░` |
| **Total** | **802,091** | 100% | |

<sub>34 public + private repositories (forks excluded) · generated and vendored files ignored · updated 2026-12-30 (UTC)</sub>
<!--LOC:END-->

</details>

---

<p align="center">
  <strong>Interested in my work?</strong><br/>
  <a href="mailto:cauavitorfigueredo@gmail.com">cauavitorfigueredo@gmail.com</a> · <a href="https://www.linkedin.com/in/caua-vitor/">LinkedIn</a>
</p>

