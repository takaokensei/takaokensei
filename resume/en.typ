#import "base.typ": *
#show heading: set block(above: 0pt, below: 0pt)
#show: resume.with(lang: "en", paper: "us-letter", lead: 5.65pt, k: 0.925, title: "Cauã Vitor Figueredo Silva | Applied AI & Machine Learning")
#ln(27pt, weight: 700, fill: ink)[Cauã Vitor Figueredo Silva]
#gap(22.7pt)
#cols(text(size: 14pt, weight: 500, fill: blue)[Applied AI & Machine Learning], text(size: 10.5pt, fill: muted)[Brazil (UTC-3), Remote])
#gap(13.6pt)
#contact[Portfolio]
#head[Experience]
#job[Undergraduate Research Fellow in Artificial Intelligence][Nov 2026 - Present][Rio Grande do Norte Public Prosecution Service (MPRN) and UFRN]
#dots(
  [Ranked first among applicants for an AI research fellowship in legal document analysis.],
  [Co-develop a Python REST API for legal document processing with FastAPI. RabbitMQ queues tasks and LangGraph coordinates AI workflows.],
  [Build features that let users track API requests and view results in a Streamlit chat.],
)
#gap(9.8pt)
#job[Undergraduate Researcher in Natural Language Processing (NLP)][2025 - 2026][PIBIC/UFRN · Jurix · #text(size: 10pt, a("https://github.com/takaokensei/jurix")[github.com/takaokensei/jurix])]
#dots(
  [Built a RAG prototype for searching Natal’s municipal laws by topic and date, with citations linked to original PDF pages.],
  [Combined keyword and vector search in PostgreSQL with pgvector and reranked results.],
  [Evaluated local and hosted LLMs for JSON validity and support from retrieved passages.],
)
#head[Open Source]
// OSS:START
#dots(first: 0pt,
  [#text(weight: 600, fill: ink)[22 pull requests merged into 8 projects I don’t own], two of them at Apache:],
  [#pr("https://github.com/apache/otava/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apache Otava, 5 PRs]. Fixed JSON imports, log reports and the handling of metric names.],
  [#pr("https://github.com/apache/iceberg-python/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apache PyIceberg, 5 PRs]. Fixed UUID reads and errors after removing partition fields.],
  [#pr("https://github.com/dickwu/apple-design-skill/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apple Design Skill, 4 PRs]. Added web design tokens and automated contrast checks.],
  [Also: #pr("https://github.com/duckdb/dbt-duckdb/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[dbt-duckdb], 2 PRs; #pr("https://github.com/orridian/osel/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[OSEL], 2 PRs; #pr("https://github.com/posit-dev/great-tables/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Great Tables], 2 PRs; #pr("https://github.com/TanStack/ai/pull/2598")[TanStack AI], 1 PR; #pr("https://github.com/ibis-project/ibis/pull/12282")[Ibis], 1 PR.],
  [Under review: #pr("https://github.com/apache/ossie-converters/pulls?q=is%3Apr+is%3Aopen+author%3Atakaokensei")[Apache Ossie], 8 PRs.],
)
// OSS:END
#head[Projects]
#project("takaokensei/newslens-classifier")[NewsLens · News classification][On 63 held-out articles, BERT + SVM scored 100% accuracy and TF-IDF + SVM 96.8%. Loading and prediction averaged 2.23 s and 0.08 s over five runs, with BERT cached after the first run.]
#gap(7.8pt)
#project("takaokensei/nlp-clustering-benchmark")[Portuguese text clustering][Achieved an adjusted Rand index of 0.941 on PT-6 with BGE-M3 and k-means. Compared dense embeddings with TF-IDF for clustering short Portuguese texts.]
#gap(7.8pt)
#project("takaokensei/newsgraph")[NewsGraph · Knowledge graphs][Mapped relationships between people, places and organizations in Neo4j using entities extracted from news articles with a local Llama 3 model.]
#head[Education]
#job[B.S. in Electrical Engineering][Expected 2027][Federal University of Rio Grande do Norte (UFRN)]
#head[Skills]
#skill[Programming and data][Python, SQL, pandas, NumPy, PostgreSQL, pgvector, Elasticsearch]
#gap(5.03pt)
#skill[Machine learning][PyTorch, scikit-learn, NLP, embeddings, RAG, LLM evaluation]
#gap(5.03pt)
#skill[Development][REST APIs, FastAPI, Streamlit, LangGraph, RabbitMQ, pytest]
#gap(5.03pt)
#skill[Tools][Git, Docker, Excel, PowerPoint]
#gap(5.03pt)
#skill[Languages][Portuguese (native), English (professional working proficiency)]
