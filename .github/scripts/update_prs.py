#!/usr/bin/env python3
"""Update the merged pull request counts in README.md.

Counts sit between <!--PR:key--> and <!--/PR-->, where key is "total" or an
owner/repo name. Only pull requests merged into other people's repositories count.
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from collections import Counter
from pathlib import Path


def merged_repos(user, token):
    query = urllib.parse.quote(f"type:pr is:merged author:{user} -user:{user}")
    repos, page = [], 1
    while True:
        request = urllib.request.Request(
            f"https://api.github.com/search/issues?q={query}&per_page=100&page={page}",
            headers={"Accept": "application/vnd.github+json"},
        )
        if token:
            request.add_header("Authorization", f"Bearer {token}")
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.load(response)
        if data["incomplete_results"]:
            sys.exit("GitHub returned incomplete results; README left unchanged.")
        repos += ["/".join(item["repository_url"].split("/")[-2:]) for item in data["items"]]
        if not data["items"] or len(repos) >= data["total_count"]:
            return repos
        page += 1


def update(text, repos):
    counts = Counter(repo.lower() for repo in repos)
    counts["total"] = len(repos)
    return re.sub(
        r"<!--PR:([^>]+?)-->\d+<!--/PR-->",
        lambda m: f"<!--PR:{m[1]}-->{counts[m[1].lower()]}<!--/PR-->",
        text,
    )


if __name__ == "__main__":
    readme = Path(sys.argv[1] if len(sys.argv) > 1 else "README.md")
    repos = merged_repos(os.environ["GH_USER"], os.environ.get("GH_TOKEN"))
    if not repos:
        sys.exit("No merged pull requests found; README left unchanged.")
    new = update(readme.read_text(encoding="utf-8"), repos)
    readme.write_text(new, encoding="utf-8", newline="\n")
    print(f"{len(repos)} merged: {dict(Counter(repos))}")
