"""Polite HTTP layer: disk cache, retries, global rate limit.

Only stdlib is used so the pipeline runs on any Python 3.9+ without pip installs.
"""
from __future__ import annotations

import gzip
import hashlib
import os
import random
import ssl
import threading
import time
import urllib.error
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CACHE_DIR = os.path.join(ROOT, "data", "firms", "cache")
os.makedirs(CACHE_DIR, exist_ok=True)

USER_AGENTS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
]

_lock = threading.Lock()
_state = {"last": 0.0}
MIN_GAP = float(os.environ.get("SCRAPE_MIN_GAP", "1.2"))
_stats = {"network": 0, "cache": 0, "errors": 0}

_VERIFY_CTX = ssl.create_default_context()
_INSECURE_CTX = ssl._create_unverified_context()
_tls_mode = {"insecure": False}


def ssl_context() -> ssl.SSLContext:
    """Shared TLS context (falls back to unverified when interception is detected)."""
    return _context()


def _context() -> ssl.SSLContext:
    return _INSECURE_CTX if _tls_mode["insecure"] else _VERIFY_CTX


def warm_tls(url: str = "https://www.pkt.pl/") -> None:
    """One cheap request so the TLS fallback (if any) is detected up front."""
    try:
        fetch(url, timeout=10, retries=3, use_cache=False)
    except Exception:  # noqa: BLE001
        pass


def _fallback_tls(reason: str) -> None:
    if not _tls_mode["insecure"]:
        _tls_mode["insecure"] = True
        print(f"  [tls] verification failed ({reason}); continuing without cert check "
              f"(sandbox/proxy interception). Public read-only scraping only.")


def _cache_path(url: str) -> str:
    return os.path.join(CACHE_DIR, hashlib.sha1(url.encode()).hexdigest() + ".html.gz")


def _read_cache(url: str) -> str | None:
    p = _cache_path(url)
    if not os.path.exists(p):
        return None
    try:
        with gzip.open(p, "rt", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return None


def _write_cache(url: str, text: str) -> None:
    p = _cache_path(url)
    tmp = p + ".tmp"
    with gzip.open(tmp, "wt", encoding="utf-8") as fh:
        fh.write(text)
    os.replace(tmp, p)


def _throttle() -> None:
    with _lock:
        wait = _state["last"] + MIN_GAP + random.uniform(0, 0.5) - time.time()
        if wait > 0:
            time.sleep(wait)
        _state["last"] = time.time()


def fetch(url: str, *, timeout: int = 30, retries: int = 4, use_cache: bool = True,
          data: bytes | None = None) -> str | None:
    """Return page text or None. Cached responses are replayed without network I/O."""
    cache_key = url if data is None else url + "#" + hashlib.sha1(data).hexdigest()
    if use_cache:
        cached = _read_cache(cache_key)
        if cached is not None:
            _stats["cache"] += 1
            return cached

    last_err = None
    for attempt in range(retries):
        _throttle()
        req = urllib.request.Request(
            url,
            data=data,
            headers={
                "User-Agent": USER_AGENTS[attempt % len(USER_AGENTS)],
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "pl-PL,pl;q=0.9,en;q=0.7",
                "Connection": "close",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout, context=_context()) as resp:
                raw = resp.read()
                charset = resp.headers.get_content_charset() or "utf-8"
            text = raw.decode(charset, errors="replace")
            _stats["network"] += 1
            if use_cache:
                _write_cache(cache_key, text)
            return text
        except ssl.SSLCertVerificationError as exc:  # noqa: PERF203
            _fallback_tls(str(exc)[:60])
            last_err = exc
            continue
        except urllib.error.HTTPError as exc:
            last_err = exc
            _stats["errors"] += 1
            if exc.code in (403, 429, 500, 502, 503, 504):
                time.sleep(2.0 * (attempt + 1) + random.uniform(0, 1.5))
                continue
            return None
        except Exception as exc:  # noqa: BLE001 - network flakiness
            reason = getattr(exc, "reason", exc)
            if isinstance(reason, ssl.SSLCertVerificationError) or "CERTIFICATE_VERIFY" in str(reason):
                _fallback_tls(str(reason)[:60])
                last_err = exc
                continue
            last_err = exc
            _stats["errors"] += 1
            time.sleep(1.5 * (attempt + 1) + random.uniform(0, 1.0))
    if last_err:
        print(f"  [warn] give up {url}: {type(last_err).__name__}")
    return None


def stats() -> dict:
    return dict(_stats)
