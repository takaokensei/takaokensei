#import "base.typ": *
#show heading: set block(above: 0pt, below: 0pt)
#show: resume.with(lang: "pt", paper: "a4", k: 0.91, title: "Cauã Vitor Figueredo Silva | Estágio ou vaga júnior em IA aplicada e machine learning")
#ln(27pt, weight: 700, fill: ink)[Cauã Vitor Figueredo Silva]
#gap(22.7pt)
#cols(text(size: 14pt, weight: 500, fill: blue)[IA aplicada e machine learning], text(size: 10.5pt, fill: muted)[Estágio ou vaga júnior · Natal/RN ou remoto no Brasil])
#gap(13.6pt)
#contact[Portfólio]
#head[Experiência em pesquisa aplicada]
#job[Bolsista de graduação em Inteligência Artificial][nov. 2026 - atual][Ministério Público do Estado do Rio Grande do Norte (MPRN) e UFRN]
#dots(
  [1º lugar na seleção para a bolsa de pesquisa em IA aplicada a documentos jurídicos.],
  [Desenvolvo com a equipe uma API REST em Python com FastAPI. O RabbitMQ distribui tarefas e o LangGraph coordena os fluxos de IA.],
  [Contribuo para o chat em Streamlit que acompanha as consultas à API e exibe os resultados.],
)
#gap(9.8pt)
#job[Iniciação científica em processamento de linguagem natural (PLN)][2025 - 2026][PIBIC/UFRN · Jurix · #text(size: 10pt, a("https://github.com/takaokensei/jurix")[github.com/takaokensei/jurix])]
#dots(
  [Criei um protótipo RAG para pesquisar a legislação de Natal por assunto e vigência, com citações ligadas às páginas do PDF.],
  [Combinei busca textual e vetorial no PostgreSQL com pgvector e reordenei os resultados.],
  [Avaliei modelos locais e em nuvem quanto ao formato JSON e ao respaldo nas fontes.],
)
#head[Open Source]
// OSS:START
#dots(first: 0pt,
  [#text(weight: 600, fill: ink)[107 pull requests aceitos em 16 projetos de outras equipes], seis deles da Apache:],
  [#pr("https://github.com/posit-dev/pointblank/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Pointblank, 38 PRs]. Corrigi comparações de tabelas em colunas anuláveis e Arrow do pandas.],
  [#pr("https://github.com/posit-dev/great-docs/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Great Docs, 22 PRs]. Corrigi prévias de tabelas e a conversão de textos em RST.],
  [#pr("https://github.com/sqlfluff/sqlfluff/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[SQLFluff, 8 PRs]. Corrigi a leitura de lambdas com vários parâmetros no DuckDB.],
  [#pr("https://github.com/apache/iceberg-python/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apache PyIceberg, 7 PRs]. Corrigi leituras com UUID e erros após remover partições.],
  [Também: #pr("https://github.com/apache/ossie-converters/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apache Ossie], 6 PRs; #pr("https://github.com/apache/otava/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apache Otava], 5 PRs; #pr("https://github.com/dickwu/apple-design-skill/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Apple Design Skill], 4 PRs; #pr("https://github.com/TanStack/ai/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[TanStack AI], 3 PRs; #pr("https://github.com/duckdb/dbt-duckdb/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[dbt-duckdb], 2 PRs; #pr("https://github.com/orridian/osel/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[OSEL], 2 PRs; #pr("https://github.com/posit-dev/great-tables/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[Great Tables], 2 PRs; #pr("https://github.com/delta-io/delta-rs/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[delta-rs], 2 PRs; #pr("https://github.com/apache/hamilton/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[hamilton], 2 PRs; #pr("https://github.com/apache/sedona-db/pulls?q=is%3Apr+is%3Amerged+author%3Atakaokensei")[sedona-db], 2 PRs; #pr("https://github.com/ibis-project/ibis/pull/12282")[Ibis], 1 PR; #pr("https://github.com/apache/arrow-rs/pull/12932")[arrow-rs], 1 PR.],
)
// OSS:END
#head[Projetos]
#project("takaokensei/newslens-classifier")[NewsLens · Classificação de notícias][Em 63 notícias de teste, BERT + SVM atingiu 100% de acurácia e TF-IDF + SVM, 96,8%. A carga e a previsão levaram em média 2,23 s e 0,08 s em cinco tentativas, com BERT em cache após a primeira.]
#gap(7.8pt)
#project("takaokensei/nlp-clustering-benchmark")[NLP Clustering · Agrupamento de textos][Testei seis algoritmos e quatro representações de texto em duas bases. Na PT-6, a combinação de BGE-M3 e K-Means atingiu índice de Rand ajustado (ARI) de 0,941.]
#gap(7.8pt)
#project("takaokensei/newsgraph")[NewsGraph · Grafos de conhecimento][Extraí nomes de pessoas, organizações e lugares de notícias com o Llama 3 executado localmente. Mapeei as relações entre essas entidades no Neo4j.]
#head[Formação acadêmica]
#job[Bacharelado em Engenharia Elétrica][Conclusão prevista em 2027][Universidade Federal do Rio Grande do Norte (UFRN)]
#head[Competências]
#skill[Programação e dados][Python, SQL, pandas, NumPy, PostgreSQL, pgvector, Elasticsearch]
#gap(5.03pt)
#skill[Machine learning][PyTorch, scikit-learn, NLP, embeddings, RAG, avaliação de LLMs]
#gap(5.03pt)
#skill[Desenvolvimento][APIs REST, FastAPI, Streamlit, LangGraph, RabbitMQ, pytest]
#gap(5.03pt)
#skill[Ferramentas][Git, Docker, Excel, PowerPoint]
#gap(5.03pt)
#skill[Certificações][Microsoft Applied Skills: #a("https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/1BE4248754E74B2?sharingId=1954F9B72031E83F")[Generative AI Chat App], #a("https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/64B5EA08A62F97C3?sharingId=1954F9B72031E83F")[AI Agents] e #a("https://learn.microsoft.com/api/credentials/share/en-us/CauVitor-3656/40F0B22933ECB8F7?sharingId=1954F9B72031E83F")[AI with PostgreSQL]]
#gap(5.03pt)
#skill[Idiomas][Português nativo e inglês C2 no teste #a("https://cert.efset.org/pt/zLNs4t")[EF SET] (74/100)]
