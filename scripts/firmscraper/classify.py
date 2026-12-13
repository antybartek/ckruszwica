"""Assigns each company to one of the three requested groups."""
from __future__ import annotations

import re
import unicodedata

TIERS = {
    "A": "Stacja demontażu pojazdów",
    "B": "Auto-szrot / hurtownia części używanych",
    "C": "Warsztat / drobny handlarz części",
    "D": "Niesklasyfikowane",
}

_STRONG_A = [
    r"stacj\w*\s+demonta\w*",
    r"demonta\w*\s+pojazd",
    r"demonta\w*\s+samochod",
    r"kasacj\w*\s+pojazd",
    r"kasacj\w*\s+samochod",
    r"autokasacj",
    r"z[łl]omowanie\s+(samochod|pojazd)",
    r"punkt\w*\s+zbierania\s+pojazd",
]

# companies that surface in "dismantling" searches but do something else
_NEGATIVE = [
    r"pomoc\s+drogow",
    r"holowanie",
    r"lawet",
    r"regeneracj",
    r"sklep",
    r"transport\s+osob",
]

_PATTERNS = {
    "A": _STRONG_A,
    "B": [
        r"skup\w*\s+(samochod|aut|pojazd)",
        r"auto\s*-?\s*z[łl]om",
        r"autoz[łl]om",
        r"cz[eę][śs]ci\s+u[żz]ywane",
        r"u[żz]ywane\s+cz[eę][śs]ci",
        r"hurtowni\w*\s+cz[eę][śs]ci",
        r"rozbi[oó]rk\w*\s+(samochod|aut|pojazd)",
        r"cz[eę][śs]ci\s+z\s+rozbi",
        r"szrot",
        r"magazyn\w*\s+cz[eę][śs]ci",
        r"skup\w*\s+cz[eę][śs]ci",
        r"z[łl]omowanie",
    ],
    "C": [
        r"warsztat",
        r"mechanik\w*\s+samochod",
        r"blachar\w*",
        r"lakierni\w*",
        r"lakiernictw\w*",
        r"komis\w*",
        r"autokomis",
        r"cz[eę][śs]ci\s+samochodowe",
        r"handel\w*\s+cz[eę][śs]ciami",
        r"elektromechanik",
        r"diagnostyk\w*\s+samochod",
        r"serwis\w*\s+samochod",
        r"pomoc\s+drogow",
        r"holowanie",
        r"lawet",
        r"regeneracj",
        r"sklep",
    ],
}


def fold(text: str) -> str:
    text = (text or "").lower()
    text = text.replace("ł", "l")
    text = unicodedata.normalize("NFKD", text)
    return "".join(c for c in text if not unicodedata.combining(c))


_COMPILED = {tier: [re.compile(p) for p in pats] for tier, pats in _PATTERNS.items()}
_NEGATIVE_RX = [re.compile(p) for p in _NEGATIVE]


def classify(*texts: str, query_tier: str | None = None) -> str:
    haystack = " ".join(fold(t) for t in texts if t)
    # a real dismantling station always carries one of the legal-activity phrases
    for rx in _COMPILED["A"]:
        if rx.search(haystack):
            return "A"
    for tier in ("B", "C"):
        for rx in _COMPILED[tier]:
            if rx.search(haystack):
                return tier
    if query_tier == "A" and any(rx.search(haystack) for rx in _NEGATIVE_RX):
        return "C"
    return query_tier or "D"


def label(tier: str) -> str:
    return TIERS.get(tier, TIERS["D"])
