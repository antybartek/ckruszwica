"""pkt.pl scraper: enumerates business listings and extracts contact data.

pkt.pl renders each result as ``<div id="id-<companyId>" class="box-content company-row">``
and exposes name / phone / e-mail / website / address inside that block.
"""
from __future__ import annotations

import html
import re
from urllib.parse import quote

from .http import fetch

BASE = "https://www.pkt.pl"

_TAG = re.compile(r"(?s)<[^>]+>")
_WS = re.compile(r"\s+")
_CARD = re.compile(r'(?=<div id="id-\d+"[^>]*class="[^"]*company-row)')
_EMAIL = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")


def clean(value: str) -> str:
    value = html.unescape(_TAG.sub(" ", value or ""))
    return _WS.sub(" ", value).strip()


def search_url(phrase: str, page: int = 1, region: str | None = None) -> str:
    slug = quote(phrase.lower().replace(" ", "-"), safe="")
    url = f"{BASE}/szukaj/{slug}"
    if region:
        url += "/" + quote(region.lower().replace(" ", "-"), safe="")
    if page > 1:
        url += f"/{page}"
    return url


def result_count(page_html: str) -> int | None:
    m = re.search(r"<b>([\d\s]+)</b>\s*wynik", page_html) or re.search(
        r"([\d][\d\s]{1,10})\s*wynik", page_html)
    if not m:
        return None
    try:
        return int(m.group(1).replace(" ", ""))
    except ValueError:
        return None


def last_page(page_html: str) -> int:
    pages = [int(x) for x in re.findall(r'href="/szukaj/[^"]*?/(\d+)"', page_html)]
    return max(pages) if pages else 1


def _field(block: str, pattern: str) -> str:
    m = re.search(pattern, block, re.S)
    return clean(m.group(1)) if m else ""


def parse_cards(page_html: str) -> list[dict]:
    out: list[dict] = []
    for block in _CARD.split(page_html):
        if not block.startswith('<div id="id-'):
            continue
        cid = re.match(r'<div id="id-(\d+)"', block)
        name = _field(block, r'class="company-name"[^>]*>\s*<a[^>]*>(.*?)</a>')
        if not name:
            continue

        phone = _field(block, r'class="phone-content">(.*?)</span>')
        email = ""
        m = re.search(r'class="call-cell call--email".*?title="([^"]*@[^"]*)"', block, re.S)
        if m:
            cand = _EMAIL.search(html.unescape(m.group(1)))
            email = cand.group(0) if cand else ""

        www = ""
        m = re.search(r'class="call-cell call--www">\s*<a href="([^"]+)"', block, re.S)
        if m:
            www = html.unescape(m.group(1)).strip()

        street = _field(block, r'class="street-address"[^>]*>(.*?)</span>')
        # the map pin renders a single letter ("A") before the city name -> drop it
        loc_html = re.sub(r'<span class="street--pin.*?</span>\s*</span>', " ", block, flags=re.S)
        m = re.search(r'class="street--name".*?<a[^>]*>(.*?)</a>', loc_html, re.S)
        loc_text = clean(m.group(1)) if m else ""
        city = loc_text.split(",")[0].strip() if loc_text else ""
        city = re.sub(r"^[A-Z]\s+", "", city).strip()

        category = _field(block, r'class="company-category"[^>]*>\s*<a[^>]*>(.*?)</a>')
        snippet = _field(block, r'class="company-snippet[^"]*"[^>]*>(.*?)</div>')
        profile = ""
        m = re.search(r'class="company-name"[^>]*>\s*<a href="([^"]+)"', block, re.S)
        if m:
            profile = BASE + html.unescape(m.group(1))

        out.append(
            {
                "company_id": cid.group(1) if cid else "",
                "name": name,
                "phone": phone,
                "email": email,
                "website": www,
                "street": street,
                "city": city,
                "category": category,
                "snippet": snippet[:400],
                "profile_url": profile,
            }
        )
    return out


def scrape_query(phrase: str, region: str | None = None, max_pages: int = 10,
                 log=print) -> list[dict]:
    first = fetch(search_url(phrase, 1, region))
    if not first:
        return []
    total = result_count(first)
    pages = min(last_page(first), max_pages)
    rows = parse_cards(first)
    log(f"  {phrase!r} region={region or '-'} total={total} pages<= {pages} ({len(rows)} on p1)")
    for p in range(2, pages + 1):
        page = fetch(search_url(phrase, p, region))
        if not page:
            continue
        got = parse_cards(page)
        if not got:
            break
        rows.extend(got)
    for row in rows:
        row["query"] = phrase
        row["region_query"] = region or ""
    return rows
