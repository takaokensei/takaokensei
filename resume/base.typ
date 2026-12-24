#let ink = rgb("#1d1d1f")
#let body-c = rgb("#242428")
#let muted = rgb("#53565e")
#let blue = rgb("#0056b3")
#let g = state("g", 1.0)
#let ln(size, weight: 400, fill: body-c, above: 0pt, it) = block(above: above, below: 0pt, width: 100%, text(size: size, weight: weight, fill: fill, it))
#let a(url, it) = link(url, text(fill: blue, it))
#let resume(lang: "pt", paper: "a4", title: "", k: 1.0, lead: 6pt, doc) = {
  set document(title: title, author: "Cauã Vitor Figueredo Silva")
  set page(paper: paper, margin: (x: 1.5cm, top: 34.07pt, bottom: 28pt))
  set text(font: "Inter", size: 11pt, lang: lang, region: if lang == "pt" { "BR" } else { "US" }, fill: body-c, hyphenate: false)
  set par(leading: lead, spacing: 0pt, justify: false)
  g.update(k)
  doc
}
#let gap(x) = context v(x * g.get(), weak: false)
#let rule-line = { gap(13.75pt); line(length: 100%, stroke: 0.6pt + rgb("#cdd3da")) ; gap(14.06pt) }
#let head(it, first: false) = { rule-line; heading(level: 1, outlined: false, text(size: 14pt, weight: 700, fill: ink, it)); gap(7.3pt) }
#show heading: set block(above: 0pt, below: 0pt)
#let cols(l, r) = block(above: 0pt, below: 0pt, width: 100%, grid(columns: (1fr, auto), align: (left + bottom, right + bottom), l, r))
#let job(role, date, org) = {
  cols(text(size: 11.5pt, weight: 600, fill: ink, role), text(size: 10pt, weight: 500, fill: muted, date))
  gap(7.26pt); ln(10.5pt, fill: muted, org)
}
#let dot(it) = block(above: 0pt, below: 0pt, width: 100%, inset: (left: 13.2pt), {
  place(top + left, dx: -9.95pt, dy: 3.15pt, circle(radius: 1.35pt, fill: muted)); it })
#let dots(first: 5.2pt, ..items) = for (i, x) in items.pos().enumerate() { gap(if i == 0 { first } else { 6.7pt }); dot(x) }
#let project(repo, name, it) = {
  cols(text(size: 11.2pt, weight: 600, fill: ink, name), text(size: 10pt, a("https://github.com/" + repo, "github.com/" + repo)))
  gap(4.6pt); dot(it)
}
#let pr(url, it) = link(url, text(weight: 600, fill: blue, it))
#let skill(name, it) = ln(11pt, [#text(weight: 700, fill: ink, name)#h(7pt)#it])
#let contact(query: "", portfolio) = ln(10.5pt, fill: muted)[#link("mailto:cauavitorfigueredo@gmail.com")[cauavitorfigueredo\@gmail.com] · #link("https://www.linkedin.com/in/caua-vitor/")[linkedin.com/in/caua-vitor] · #link("https://github.com/takaokensei")[github.com/takaokensei] · #link("https://takaokensei.github.io/takaokensei/" + query, portfolio)]
#let ice = "https://github.com/apache/iceberg-python/pull/"
#let ossie = "https://github.com/apache/ossie-converters/pulls?q=is%3Apr+author%3Atakaokensei"
