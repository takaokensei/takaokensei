#!/usr/bin/env python3
"""Update the open source section of the README, website and resumes.

Pull requests come from GitHub; names and descriptions come from open-source.json.
A project without a description there appears with its pull request titles, and is
written to new-projects.txt so the workflow can open an issue.
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

RESUME_LINES = 5  # fixed size, so the resume stays on one page
SITE_ROWS = 4  # shown on phones before the button; style.css hides the others
ROOT = Path(__file__).resolve().parents[2]
WORDS = {
    "en": ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
    "pt": ["nenhum", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez"],
}


def search(query, token):
    """Return every issue or pull request that matches a GitHub search."""
    items, page = [], 1
    while True:
        request = urllib.request.Request(
            f"https://api.github.com/search/issues?q={urllib.parse.quote(query)}&per_page=100&page={page}",
            headers={"Accept": "application/vnd.github+json"},
        )
        if token:
            request.add_header("Authorization", f"Bearer {token}")
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.load(response)
        if data["incomplete_results"]:
            sys.exit("GitHub returned incomplete results; nothing changed.")
        items += data["items"]
        if len(items) >= data["total_count"]:
            return items
        if not data["items"]:
            sys.exit(f"Got {len(items)} of {data['total_count']} pull requests; nothing changed.")
        page += 1


def fetch(user, token):
    """Filter in the query: the workflow token gets results without state or draft fields."""
    titles = {}

    def find(filters):
        items = search(f"type:pr author:{user} -user:{user} is:public {filters}", token)
        found = {(item["repository_url"].split("/repos/")[1], item["number"]): item["title"] for item in items}
        titles.update(found)
        return set(found)

    merged = find("is:merged")
    approved = find("is:open draft:false review:approved")
    opened = find("is:open draft:false")
    return [{
        "repo": repo,
        "number": number,
        "title": titles[repo, number],
        "url": f"https://github.com/{repo}/pull/{number}",
        "state": "MERGED" if (repo, number) in merged else "OPEN",
        "approved": (repo, number) in approved,
    } for repo, number in sorted(merged | opened)]


def from_titles(pulls):
    """Describe a new project with up to two pull request titles, without prefixes such as "fix(api):"."""
    titles = [re.sub(r"^\w+(\([^)]*\))?!?:\s*", "", pull["title"]).replace("`", "").strip(" .") for pull in pulls[:2]]
    text = "; ".join(title[:1].upper() + title[1:] for title in titles) + "."
    repo = pulls[0]["repo"]
    return {"repo": repo, "name": repo.split("/")[1], "area": {"en": "Open source", "pt": "Open source"},
            "text": {"en": text, "pt": text}, "resume": {"en": "", "pt": ""}}


def group(config, pulls, user):
    merged, opened = defaultdict(list), defaultdict(list)
    for pull in pulls:
        repo = pull["repo"].lower()
        if pull["state"] == "MERGED":
            merged[repo].append(pull)
        elif pull["state"] == "OPEN":
            opened[repo].append(pull)

    def link(repo, found, query):
        if len(found) == 1:
            return found[0]["url"]
        return f"https://github.com/{repo}/pulls?q=is%3Apr+{query}+author%3A{user}"

    known = {item["repo"].lower() for item in config["projects"]}
    new = sorted(repo for repo in merged if repo not in known)
    projects = []
    for item in config["projects"] + [from_titles(merged[repo]) for repo in new]:
        found = merged.get(item["repo"].lower(), [])
        if found:
            projects.append({**item, "count": len(found), "number": found[0]["number"],
                             "url": link(item["repo"], found, "is%3Amerged")})
    projects.sort(key=lambda project: -project["count"])

    shown = {project["repo"].lower() for project in projects}
    review = []
    for item in config["projects"]:
        found = opened.get(item["repo"].lower(), [])
        if found and item["repo"].lower() not in shown:
            approved = all(pull["approved"] for pull in found)
            review.append({**item, "count": len(found), "approved": approved,
                           "url": link(item["repo"], found, "is%3Aopen")})
    return projects, review, new


def totals(projects, lang):
    """Count the pull requests, the projects and, in words, the projects at Apache."""
    apache = sum(project["repo"].startswith("apache/") for project in projects)
    word = WORDS[lang][apache] if apache < len(WORDS[lang]) else str(apache)
    return sum(project["count"] for project in projects), len(projects), word if apache else ""


def intro(projects, lang):
    total, size, apache = totals(projects, lang)
    if lang == "en":
        start = f"{total} pull requests merged into {size} projects I don’t own"
        return start, f", {apache} of them at Apache" if apache else ""
    start = f"{total} pull requests aceitos em {size} projetos de outras equipes"
    return start, f", {apache} deles da Apache" if apache else ""


def cell(text):
    return html.escape(text.rstrip("."), quote=False).replace("|", "\\|")


def render_readme(projects, review):
    start, rest = intro(projects, "en")
    lines = [f"**{start}**{rest}.", "", "| Project | Merged | What I did |", "|---|:-:|---|"]
    lines += [f"| **[{p['name']}]({p['url']})** | {p['count']} | {cell(p['text']['en'])} |" for p in projects]
    if review:
        links = " · ".join(f"[{r['name']}]({r['url']})" for r in review)
        lines += ["", f"<sub>Under review: {links}</sub>"]
    return "\n".join(lines)


def symbol(name):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-{name}"/></svg>'


def render_hero(projects):
    """Link the top of the website to the list, with the same counts."""
    total, size, apache = totals(projects, "en")
    en = f"{total} contributions merged into {size} open source projects{f', {apache} at Apache' if apache else ''}"
    total, size, apache = totals(projects, "pt")
    pt = f"{total} contribuições aceitas em {size} projetos open source{f', {apache} da Apache' if apache else ''}"
    return f'      <a class="quiet" href="#opensource"><span data-en="{en}">{pt}</span>{symbol("chevron-right")}</a>'


def render_highlights(highlights, projects, pulls):
    """Show the chosen pull requests, leaving out any that is not merged."""
    esc = html.escape
    names = {p["repo"].lower(): p for p in projects}
    merged = {(pull["repo"].lower(), pull["number"]): pull["url"] for pull in pulls if pull["state"] == "MERGED"}
    out = []
    for h in highlights:
        url, project = merged.get((h["repo"].lower(), h["number"])), names.get(h["repo"].lower())
        if not url or not project:
            continue
        name, number = esc(project["name"]), h["number"]
        out.append(f'''      <article class="oss-card">
        <p class="oss-meta">{name}</p>
        <h3 data-en="{esc(h["title"]["en"])}">{esc(h["title"]["pt"])}</h3>
        <dl>
          <div><dt data-en="Problem">Problema</dt><dd data-en="{esc(h["problem"]["en"])}">{esc(h["problem"]["pt"])}</dd></div>
          <div><dt data-en="Fix">Correção</dt><dd data-en="{esc(h["fix"]["en"])}">{esc(h["fix"]["pt"])}</dd></div>
        </dl>
        <a class="oss-link" href="{esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="Ver PR #{number} do {name}" data-label-en="View {name} PR #{number}"><span data-en="View PR #{number}">Ver PR #{number}</span>{symbol("arrow-up-right")}</a>
      </article>''')
    return ['    <div class="oss-grid">', *out, "    </div>"] if out else []


def render_site(projects, review, highlights, pulls):
    icon = symbol("arrow-up-right")
    esc = html.escape
    out = [f'    <p class="oss-intro"><span data-en="{esc("".join(intro(projects, "en")))}.">{esc("".join(intro(projects, "pt")))}.</span> '
           '<span data-en="I use AI to write code, and I review and test the result.">Uso IA para programar, e reviso e testo o resultado.</span></p>',
           *render_highlights(highlights, projects, pulls),
           '    <h3 class="oss-all" data-en="All projects">Todos os projetos</h3>',
           '    <ul class="oss-list" id="oss-list" role="list">']
    for p in projects:
        n, name = p["count"], esc(p["name"])
        one = n == 1
        label_pt = f"Ver PR #{p['number']} do {name}" if one else f"Ver {n} PRs do {name}"
        label_en = f"View {name} PR #{p['number']}" if one else f"View {n} {name} PRs"
        text = {lang: p["resume"][lang] or p["text"][lang] for lang in ("en", "pt")}
        out.append(f'''      <li class="oss-row">
        <strong>{name}</strong>
        <p data-en="{esc(text["en"])}">{esc(text["pt"])}</p>
        <a class="oss-link" href="{esc(p["url"])}" target="_blank" rel="noopener noreferrer" aria-label="{label_pt}" data-label-en="{label_en}"><span>{n} PR{"" if one else "s"}</span>{icon}</a>
      </li>''')
    out.append("    </ul>")
    size = len(projects)
    if size > SITE_ROWS:
        out.append('    <button type="button" class="btn oss-more" aria-expanded="false" aria-controls="oss-list">'
                   f'<span class="more" data-en="View all {size} projects">Ver os {size} projetos</span>'
                   f'<span class="less" data-en="See less">Ver menos</span>{symbol("chevron-down")}</button>')
    if review:
        out += ['    <div class="oss-review">', '      <span class="oss-status" data-en="Under review">Em revisão</span>']
        out += [f'      <a class="oss-link" href="{esc(r["url"])}" target="_blank" rel="noopener noreferrer"><span>{esc(r["name"])}</span>{icon}</a>' for r in review]
        out.append("    </div>")
    return "\n".join(out)


def render_resume(projects, review, lang, unnamed=0):
    start, rest = intro(projects, lang)
    lines = ["#dots(first: 0pt,", f"  [#text(weight: 600, fill: ink)[{start}]{rest}:],"]
    room = RESUME_LINES - bool(review)
    full = room if len(projects) <= room else room - 1
    for p in projects[:full]:
        amount = f"PR {p['number']}" if p["count"] == 1 else f"{p['count']} PRs"
        text = f"[{p['name']}, {amount}]. {p['resume'][lang]}".rstrip()
        lines.append(f'  [#pr("{p["url"]}"){text}],')
    if projects[full:]:
        items = [f'#pr("{p["url"]}")[{p["name"]}], {p["count"]} PR{"s" if p["count"] > 1 else ""}'
                 for p in projects[full:len(projects) - unnamed]]
        if unnamed:
            items.append({"en": f"and {unnamed} more project{'s' if unnamed > 1 else ''}",
                          "pt": f"e mais {unnamed} projeto{'s' if unnamed > 1 else ''}"}[lang])
        lines.append(f"  [{ {'en': 'Also', 'pt': 'Também'}[lang] }: {'; '.join(items)}.],")
    if review:
        approved = {"en": " (approved)", "pt": " (aprovado)"}[lang]
        items = [f'#pr("{r["url"]}")[{r["name"]}], {r["count"]} PR{"s" if r["count"] > 1 else ""}'
                 f'{approved if r["approved"] and r["count"] == 1 else ""}' for r in review]
        lines.append(f"  [{ {'en': 'Under review', 'pt': 'Em revisão'}[lang] }: {'; '.join(items)}.],")
    return "\n".join(lines + [")"])


def replace_block(path, start, end, block):
    old = path.read_text(encoding="utf-8")
    before, found_start, tail = old.partition(start)
    _, found_end, after = tail.partition(end)
    if not (found_start and found_end):
        sys.exit(f"Markers not found in {path.name}; nothing committed.")
    new = f"{before}{start}\n{block}\n{end}{after}"
    if new != old:
        path.write_text(new, encoding="utf-8", newline="\n")
    return new != old


def compile_resume(source, target):
    fonts = ["--font-path", str(source.parent / "fonts"), "--ignore-system-fonts"]
    subprocess.run(["typst", "compile", *fonts, str(source), str(target)], check=True)


def write_resume(source, projects, review, lang):
    """Update the list, naming fewer projects in its last line until the resume fits on one page."""
    before = source.read_text(encoding="utf-8")
    for unnamed in range(max(1, len(projects) - RESUME_LINES + 1)):
        replace_block(source, "// OSS:START", "// OSS:END", render_resume(projects, review, lang, unnamed))
        with tempfile.TemporaryDirectory() as folder:
            compile_resume(source, Path(folder) / "page-{p}.png")
            pages = len(list(Path(folder).glob("*.png")))
        if pages == 1:
            return source.read_text(encoding="utf-8") != before
    sys.exit(f"{source.name} now has {pages} pages; shorten a description in open-source.json.")


def bust_cache(docs):
    """Change the version in the resume links so visitors get the new PDFs."""
    def digest(*paths):
        return hashlib.sha256(b"".join(path.read_bytes() for path in paths)).hexdigest()[:8]

    index, app = docs / "index.html", docs / "app.js"
    version = digest(docs / "assets/caua-vitor-pt.pdf", docs / "assets/caua-vitor-en.pdf")
    for path in (app, index):
        text = re.sub(r"\.pdf\?v=\w+", f".pdf?v={version}", path.read_text(encoding="utf-8"))
        if path == index:
            text = re.sub(r"app\.js\?v=\w+", f"app.js?v={digest(app)}", text)
        path.write_text(text, encoding="utf-8", newline="\n")


def main():
    user = os.environ["GH_USER"]
    config = json.loads((ROOT / "open-source.json").read_text(encoding="utf-8"))
    pulls = fetch(user, os.environ.get("GH_TOKEN"))
    projects, review, new = group(config, pulls, user)
    if not projects:
        sys.exit("No merged pull requests found; nothing changed.")

    replace_block(ROOT / "README.md", "<!--OSS:START-->", "<!--OSS:END-->", render_readme(projects, review))
    index = ROOT / "docs/index.html"
    replace_block(index, "<!--OSS-HERO:START-->", "<!--OSS-HERO:END-->", render_hero(projects))
    replace_block(index, "<!--OSS:START-->", "<!--OSS:END-->", render_site(projects, review, config.get("highlights", []), pulls))
    changed = False
    for lang in ("pt", "en"):
        source = ROOT / f"resume/{lang}.typ"
        if write_resume(source, projects, review, lang) or "--pdf" in sys.argv:
            compile_resume(source, ROOT / f"docs/assets/caua-vitor-{lang}.pdf")
            changed = True
    if changed:
        bust_cache(ROOT / "docs")

    (ROOT / "new-projects.txt").write_text("".join(f"{repo}\n" for repo in new), encoding="utf-8")
    print("Merged:", {p["name"]: p["count"] for p in projects})
    print("Under review:", {r["name"]: r["count"] for r in review})
    print("Waiting for a description:", new or "none")


if __name__ == "__main__":
    main()
