#!/usr/bin/env python3
"""Controlla che tutti i link/asset relativi del sito esistano."""
from html.parser import HTMLParser
from pathlib import Path
import sys, urllib.parse

ROOT = Path(__file__).resolve().parents[1]
missing = []
forbidden = []


class Checker(HTMLParser):
    def __init__(self, page: Path):
        super().__init__()
        self.page = page

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ("href", "src") or not value:
                continue
            if "nextmatch.app" in value:
                forbidden.append((str(self.page.relative_to(ROOT)), value))
            if value.startswith(("http", "mailto:", "#")):
                continue
            clean = value.split("#")[0].split("?")[0]
            if not clean:
                continue
            target = (self.page.parent / urllib.parse.unquote(clean)).resolve()
            if clean.endswith("/"):
                target = target / "index.html"
            if not target.exists():
                missing.append((str(self.page.relative_to(ROOT)), value))


for page in sorted(ROOT.rglob("*.html")):
    Checker(page).feed(page.read_text(encoding="utf-8"))

print(f"checked {len(list(ROOT.rglob('*.html')))} HTML files")
print("missing:", missing)
print("forbidden nextmatch.app:", forbidden)
sys.exit(1 if missing or forbidden else 0)
