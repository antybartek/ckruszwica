"""Detect marketplace presence (Allegro / OLX / Otomoto) from a company's own website.

Why this way: Allegro, OLX and Otomoto do not publish e-mail addresses at all and
hide phone numbers behind anti-bot endpoints (and Allegro blocks bots outright),
so a seller list scraped from them would carry no usable contact data. Their own
websites, however, usually link to the shop they run on those platforms.
"""
from __future__ import annotations

import concurrent.futures
import csv
import json
import os
import random
import re
import ssl
import time
import urllib.error
import urllib.request
from urllib.parse import urlparse

from . import http

ROOT = http.ROOT
OUT_DIR = os.path.join(ROOT, "data", "firms")
OUT_PATH = os.path.join(OUT_DIR, "marketplaces.jsonl")
CSV_PATH = os.path.join(OUT_DIR, "baza_firm_czesci_2026-12-11.csv")

MARKETS = {
    "allegro": "allegro.pl",
    "olx": "olx.pl",
    "otomoto": "otomoto.pl",
}

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
_HREF = re.compile(r'href=["\'](https?://[^"\']+)["\']', re.I)


def normalize_domain(url: str) -> str:
    if not url:
        return ""
    if not re.match(r"https?://", url, re.I):
        url = "https://" + url
    host = urlparse(url).netloc.lower()
    return host[4:] if host.startswith("www.") else host


def find_marketplaces(url: str, timeout: int = 10) -> dict:
    result = {"domain": normalize_domain(url), "allegro": [], "olx": [],
              "otomoto": [], "status": "ok"}
    if not re.match(r"https?://", url, re.I):
        url = "https://" + url
    req = urllib.request.Request(
        url,
        headers={"User-Agent": UA,
                 "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
                 "Accept-Language": "pl-PL,pl;q=0.9"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=http.ssl_context()) as resp:
            html = resp.read(600_000).decode(resp.headers.get_content_charset() or "utf-8",
                                             errors="replace")
    except urllib.error.HTTPError as exc:
        result["status"] = f"http{exc.code}"
        return result
    except ssl.SSLError:
        return _retry_http(url, result)
    except Exception as exc:  # noqa: BLE001 - dead hosts are expected
        result["status"] = type(exc).__name__.lower()
        return _retry_http(url, result)

    for href in _HREF.findall(html):
        low = href.lower()
        for key, host in MARKETS.items():
            if host in low and len(result[key]) < 3 and href not in result[key]:
                result[key].append(href)
    return result


def _retry_http(url: str, result: dict) -> dict:
    """Many small Polish sites still live on plain HTTP only."""
    if not url.lower().startswith("https://"):
        return result
    return find_marketplaces("http://" + url[8:], timeout=10)


def load_targets(csv_path: str = CSV_PATH) -> dict[str, dict]:
    targets: dict[str, dict] = {}
    if not os.path.exists(csv_path):
        return targets
    with open(csv_path, encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh, delimiter=";"):
            url = (row.get("WWW") or "").split(" / ")[0].strip()
            dom = normalize_domain(url)
            if not dom or dom in targets:
                continue
            targets[dom] = {"url": url, "name": row.get("Nazwa", ""),
                            "tier": row.get("Kategoria", "")}
    return targets


def main() -> None:
    http.warm_tls()
    targets = load_targets()
    print(f"[marketplaces] sites to check: {len(targets)}")
    done: dict[str, dict] = {}
    if os.path.exists(OUT_PATH):
        with open(OUT_PATH, encoding="utf-8") as fh:
            for line in fh:
                if line.strip():
                    rec = json.loads(line)
                    done[rec["domain"]] = rec
        print(f"[marketplaces] already cached: {len(done)}")

    todo = [(d, t) for d, t in targets.items() if d not in done]
    started = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futures = {}
        for dom, info in todo:
            futures[pool.submit(find_marketplaces, info["url"])] = dom
            time.sleep(random.uniform(0.02, 0.08))
        for i, fut in enumerate(concurrent.futures.as_completed(futures), 1):
            dom = futures[fut]
            try:
                rec = fut.result()
            except Exception:  # noqa: BLE001
                rec = {"domain": dom, "allegro": [], "olx": [], "otomoto": [],
                       "status": "crash"}
            done[dom] = rec
            if i % 50 == 0:
                elapsed = time.time() - started
                print(f"  {i}/{len(todo)} ({elapsed:.0f}s)")

    with open(OUT_PATH, "w", encoding="utf-8") as fh:
        for rec in done.values():
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")

    hits = {k: sum(1 for r in done.values() if r.get(k)) for k in MARKETS}
    statuses: dict[str, int] = {}
    for rec in done.values():
        statuses[rec.get("status", "?")] = statuses.get(rec.get("status", "?"), 0) + 1
    print(f"[marketplaces] saved {len(done)} -> {OUT_PATH}")
    print(f"[marketplaces] hits: {hits}")
    print(f"[marketplaces] statuses: {dict(sorted(statuses.items(), key=lambda x: -x[1])[:6])}")


if __name__ == "__main__":
    main()
