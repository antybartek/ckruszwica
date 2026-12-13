"""Orchestrator: runs the query plan, deduplicates, classifies and exports."""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import unicodedata
from datetime import date

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

from . import classify, http, pkt

ROOT = http.ROOT
OUT_DIR = os.path.join(ROOT, "data", "firms")
os.makedirs(OUT_DIR, exist_ok=True)

REGIONS = [
    "dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie",
    "małopolskie", "mazowieckie", "opolskie", "podkarpackie", "podlaskie",
    "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie",
    "wielkopolskie", "zachodniopomorskie",
]

# tier, phrase, pages per single query, region slicing
PLAN: list[dict] = [
    # --- A: legalne stacje demontażu ---
    {"tier": "A", "phrase": "stacja demontażu pojazdów", "pages": 10, "regions": None},
    {"tier": "A", "phrase": "demontaż pojazdów", "pages": 2, "regions": REGIONS},
    {"tier": "A", "phrase": "kasacja pojazdów", "pages": 2, "regions": REGIONS},
    {"tier": "A", "phrase": "złomowanie samochodów", "pages": 2, "regions": REGIONS},
    {"tier": "A", "phrase": "auto kasacja", "pages": 8, "regions": None},
    {"tier": "A", "phrase": "stacja demontażu samochodów", "pages": 5, "regions": None},
    {"tier": "A", "phrase": "kasacja samochodów", "pages": 6, "regions": None},
    # --- B: szroty / hurtownie części używanych ---
    {"tier": "B", "phrase": "części samochodowe używane", "pages": 20, "regions": None},
    {"tier": "B", "phrase": "używane części samochodowe", "pages": 12, "regions": None},
    {"tier": "B", "phrase": "hurtownia części używanych", "pages": 10, "regions": None},
    {"tier": "B", "phrase": "skup samochodów", "pages": 10, "regions": None},
    {"tier": "B", "phrase": "auto złom", "pages": 8, "regions": None},
    {"tier": "B", "phrase": "skup aut", "pages": 8, "regions": None},
    {"tier": "B", "phrase": "rozbiórka samochodów", "pages": 6, "regions": None},
    {"tier": "B", "phrase": "części z rozbiórki", "pages": 5, "regions": None},
    {"tier": "B", "phrase": "magazyn części używanych", "pages": 5, "regions": None},
    # --- C: warsztaty / drobni handlarze ---
    {"tier": "C", "phrase": "warsztat samochodowy", "pages": 2, "regions": REGIONS},
    {"tier": "C", "phrase": "mechanika samochodowa", "pages": 2, "regions": REGIONS},
    {"tier": "C", "phrase": "blacharstwo samochodowe", "pages": 2, "regions": REGIONS},
    {"tier": "C", "phrase": "autokomis", "pages": 2, "regions": REGIONS},
    {"tier": "C", "phrase": "komis samochodowy", "pages": 2, "regions": REGIONS},
    {"tier": "C", "phrase": "handel częściami samochodowymi", "pages": 5, "regions": None},
    {"tier": "C", "phrase": "części używane bmw", "pages": 4, "regions": None},
    {"tier": "C", "phrase": "części używane audi", "pages": 4, "regions": None},
    {"tier": "C", "phrase": "części używane volkswagen", "pages": 4, "regions": None},
    {"tier": "C", "phrase": "części używane mercedes", "pages": 3, "regions": None},
    {"tier": "C", "phrase": "części używane opel", "pages": 3, "regions": None},
    {"tier": "C", "phrase": "części używane ford", "pages": 3, "regions": None},
]


def fold(text: str) -> str:
    text = (text or "").lower().replace("ł", "l")
    text = unicodedata.normalize("NFKD", text)
    text = "".join(c for c in text if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def norm_phone(value: str) -> str:
    digits = re.sub(r"\D", "", value or "")
    if digits.startswith("0048"):
        digits = digits[4:]
    if digits.startswith("48") and len(digits) > 9:
        digits = digits[2:]
    return digits[-9:] if len(digits) >= 9 else ""


_NAME_NOISE = (
    "sp z o o", "spolka z ograniczona odpowiedzialnoscia", "sp z oo", "s c",
    "sp j", "sp k", "sa", "s a", "spolka jawna", "spolka komandytowa",
    "przedsiebiorstwo", "firma", "pphu", "phu", "puh", "fhu", "zaklad",
)


def norm_name(value: str) -> str:
    text = fold(value)
    for noise in _NAME_NOISE:
        text = text.replace(noise, " ")
    return re.sub(r"\s+", " ", text).strip()


def domain_of(url: str) -> str:
    m = re.match(r"https?://([^/]+)", (url or "").strip(), re.I)
    if not m:
        return ""
    host = m.group(1).lower()
    return host[4:] if host.startswith("www.") else host


TOPUP_PLAN: list[dict] = [
    {"tier": "A", "phrase": "kasacja samochodów", "pages": 20, "regions": None},
    {"tier": "A", "phrase": "demontaż samochodów", "pages": 10, "regions": None},
    {"tier": "A", "phrase": "kasacja aut", "pages": 8, "regions": None},
    {"tier": "A", "phrase": "skup pojazdów", "pages": 8, "regions": None},
    {"tier": "A", "phrase": "recykling pojazdów", "pages": 6, "regions": None},
    {"tier": "A", "phrase": "stacja demontażu", "pages": 6, "regions": None},
    {"tier": "A", "phrase": "punkt zbierania pojazdów", "pages": 4, "regions": None},
    {"tier": "B", "phrase": "części używane", "pages": 10, "regions": None},
    {"tier": "B", "phrase": "skup aut uszkodzonych", "pages": 6, "regions": None},
    {"tier": "B", "phrase": "części z anglii", "pages": 5, "regions": None},
    {"tier": "A", "phrase": "demontaż pojazdów", "pages": 10, "regions": None},
    {"tier": "A", "phrase": "kasacja pojazdów", "pages": 15, "regions": None},
    {"tier": "A", "phrase": "złomowanie samochodów", "pages": 10, "regions": None},
    {"tier": "A", "phrase": "demontaż aut", "pages": 8, "regions": None},
    {"tier": "A", "phrase": "recykling samochodów", "pages": 5, "regions": None},
    {"tier": "A", "phrase": "skup złomu samochodowego", "pages": 5, "regions": None},
]


def run_plan(limit_pages: int | None = None, plan: list[dict] | None = None, log=print) -> list[dict]:
    rows: list[dict] = []
    page_count = 0
    for item in (plan or PLAN):
        if limit_pages is not None and page_count >= limit_pages:
            break
        regions = item["regions"] or [None]
        for region in regions:
            budget = None if limit_pages is None else max(0, limit_pages - page_count)
            pages = item["pages"] if budget is None else min(item["pages"], max(1, budget))
            got = pkt.scrape_query(item["phrase"], region, pages, log=log)
            page_count += pages
            for row in got:
                row["query_tier"] = item["tier"]
                row["region"] = region or ""
            rows.extend(got)
            if limit_pages is not None and page_count >= limit_pages:
                break
    log(f"[plan] queries done, raw rows={len(rows)}, pages budget used={page_count}")
    return rows


def _keys(row: dict) -> list[str]:
    keys = []
    phone = norm_phone(row.get("phone", ""))
    if phone:
        keys.append("p:" + phone)
    email = (row.get("email") or "").lower()
    if email:
        keys.append("e:" + email)
    dom = domain_of(row.get("website", ""))
    if dom and dom not in ("facebook.com", "olx.pl", "allegro.pl"):
        keys.append("d:" + dom)
    name = norm_name(row.get("name", ""))
    if name:
        keys.append("n:" + name + "|" + fold(row.get("city", "")))
    return keys


def dedupe(rows: list[dict]) -> list[dict]:
    groups: dict[int, dict] = {}
    key_owner: dict[str, int] = {}
    next_id = 0

    for row in rows:
        keys = _keys(row)
        owners = {key_owner[k] for k in keys if k in key_owner}
        if not owners:
            gid = next_id
            next_id += 1
            groups[gid] = {
                "name": row.get("name", ""),
                "phones": set(),
                "emails": set(),
                "sites": set(),
                "cities": set(),
                "streets": set(),
                "regions": set(),
                "categories": set(),
                "snippets": [],
                "profiles": set(),
                "queries": set(),
                "tiers": set(),
                "source": {"pkt.pl"},
            }
        else:
            gid = min(owners)
            if len(owners) > 1:
                for other in owners:
                    if other == gid or other not in groups:
                        continue
                    src, dst = groups.pop(other), groups[gid]
                    for f in ("phones", "emails", "sites", "cities", "streets",
                              "regions", "categories", "profiles", "queries", "tiers"):
                        dst[f] |= src[f]
                    dst["snippets"] += src["snippets"]
                    dst["source"] |= src["source"]
                    for k, v in list(key_owner.items()):
                        if v == other:
                            key_owner[k] = gid

        rec = groups[gid]
        for key in keys:
            key_owner[key] = gid
        if row.get("phone"):
            rec["phones"].add(row["phone"].strip())
        if row.get("email"):
            rec["emails"].add(row["email"].strip().lower())
        if row.get("website"):
            rec["sites"].add(row["website"].strip())
        if row.get("city"):
            rec["cities"].add(row["city"].strip())
        if row.get("street"):
            rec["streets"].add(row["street"].strip())
        if row.get("region"):
            rec["regions"].add(row["region"])
        if row.get("category"):
            rec["categories"].add(row["category"])
        if row.get("profile_url"):
            rec["profiles"].add(row["profile_url"])
        if row.get("query"):
            rec["queries"].add(row["query"])
        if row.get("query_tier"):
            rec["tiers"].add(row["query_tier"])
        if row.get("snippet"):
            rec["snippets"].append(row["snippet"])
        if len(row.get("name", "")) > len(rec["name"]):
            rec["name"] = row["name"]
        if not rec["name"]:
            rec["name"] = row.get("name", "")

    out = []
    for gid, rec in groups.items():
        text = " ".join([rec["name"], *rec["categories"], *rec["snippets"][:3]])
        query_tier = min(rec["tiers"]) if rec["tiers"] else None
        tier = classify.classify(text, query_tier=query_tier)
        out.append(
            {
                "id": gid,
                "name": rec["name"].strip(),
                "tier": tier,
                "tier_label": classify.label(tier),
                "phones": sorted(rec["phones"]),
                "emails": sorted(rec["emails"]),
                "sites": sorted(rec["sites"]),
                "city": sorted(rec["cities"])[0] if rec["cities"] else "",
                "street": sorted(rec["streets"])[0] if rec["streets"] else "",
                "region": sorted(rec["regions"])[0] if rec["regions"] else "",
                "category": sorted(rec["categories"])[0] if rec["categories"] else "",
                "queries": sorted(rec["queries"]),
                "sources": sorted(rec["source"]),
                "profile": sorted(rec["profiles"])[0] if rec["profiles"] else "",
            }
        )
    out.sort(key=lambda r: (r["tier"], r["region"], fold(r["city"]), fold(r["name"])))
    return out


def load_marketplace_map() -> dict:
    """domain -> {allegro:[], olx:[], otomoto:[]} produced by marketplaces.py"""
    path = os.path.join(OUT_DIR, "marketplaces.jsonl")
    mapping: dict = {}
    if not os.path.exists(path):
        return mapping
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            if not line.strip():
                continue
            rec = json.loads(line)
            if rec.get("domain"):
                mapping[rec["domain"]] = rec
    return mapping


def market_links(rec: dict, mapping: dict) -> tuple[str, str, str]:
    for site in rec.get("sites", []):
        dom = domain_of(site)
        hit = mapping.get(dom)
        if not hit:
            continue
        def clean_link(urls):
            url = (urls or [""])[0]
            if not url:
                return ""
            # keep identifiers, drop tracking params
            if "us_id=" in url or "id=" in url:
                return url
            return url.split("?")[0]

        allegro = clean_link(hit.get("allegro"))
        olx = clean_link(hit.get("olx"))
        otomoto = clean_link(hit.get("otomoto"))
        if allegro or olx or otomoto:
            return allegro, olx, otomoto
    return "", "", ""


def contact_status(rec: dict) -> str:
    has_phone, has_email = bool(rec.get("phones")), bool(rec.get("emails"))
    if has_phone and has_email:
        return "telefon + e-mail"
    if has_phone:
        return "tylko telefon"
    if has_email:
        return "tylko e-mail"
    return "brak kontaktu"


_STATUS_RANK = {"telefon + e-mail": 0, "tylko telefon": 1, "tylko e-mail": 2, "brak kontaktu": 3}


def export(records: list[dict], suffix: str = "") -> tuple[str, str]:
    today = date.today().isoformat()
    tag = f"_{suffix}" if suffix else ""
    csv_path = os.path.join(OUT_DIR, f"baza_firm_czesci_{today}{tag}.csv")
    xlsx_path = os.path.join(OUT_DIR, f"baza_firm_czesci_{today}{tag}.xlsx")

    header = ["Lp.", "Kategoria", "Nazwa", "Telefon", "E-mail", "WWW",
              "Allegro", "OLX", "Otomoto", "Miejscowość", "Ulica", "Województwo",
              "Status kontaktu", "Profil pkt.pl", "Źródło", "Zapytania"]

    mp_map = load_marketplace_map()

    records = sorted(
        records,
        key=lambda r: (r["tier"], _STATUS_RANK[contact_status(r)], fold(r["name"])),
    )

    with open(csv_path, "w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh, delimiter=";")
        writer.writerow(header)
        for i, r in enumerate(records, 1):
            allegro, olx, otomoto = market_links(r, mp_map)
            writer.writerow([
                i, r["tier_label"], r["name"], " / ".join(r["phones"]),
                " / ".join(r["emails"]), " / ".join(r["sites"]), allegro, olx, otomoto,
                r["city"], r["street"], r["region"], contact_status(r), r["profile"],
                ", ".join(r["sources"]), " | ".join(r["queries"]),
            ])

    wb = Workbook()
    ws = wb.active
    ws.title = "Wszystkie firmy"
    widths = [6, 38, 46, 26, 34, 34, 40, 40, 40, 18, 30, 20, 18, 46, 14, 34]
    head_fill = PatternFill("solid", fgColor="1F3A5F")
    head_font = Font(color="FFFFFF", bold=True, size=11)

    def write_sheet(sheet, data):
        sheet.append(header)
        for cell in sheet[1]:
            cell.fill = head_fill
            cell.font = head_font
            cell.alignment = Alignment(vertical="center", wrap_text=True)
        for i, rec in enumerate(data, 1):
            allegro, olx, otomoto = market_links(rec, mp_map)
            sheet.append([
                i, rec["tier_label"], rec["name"], ", ".join(rec["phones"]),
                ", ".join(rec["emails"]), ", ".join(rec["sites"]), allegro, olx, otomoto,
                rec["city"], rec["street"], rec["region"], contact_status(rec),
                rec["profile"], ", ".join(rec["sources"]), " | ".join(rec["queries"]),
            ])
        for idx, width in enumerate(widths, 1):
            sheet.column_dimensions[get_column_letter(idx)].width = width
        sheet.freeze_panes = "A2"
        sheet.auto_filter.ref = f"A1:{get_column_letter(len(header))}{sheet.max_row}"
        for row in sheet.iter_rows(min_row=2):
            for cell in row:
                cell.alignment = Alignment(vertical="top", wrap_text=False)

    write_sheet(ws, records)

    for tier, title in (("A", "Stacje demontażu"), ("B", "Szroty i hurtownie"),
                        ("C", "Warsztaty i handlarze"), ("D", "Niesklasyfikowane")):
        subset = [r for r in records if r["tier"] == tier]
        sheet = wb.create_sheet(title[:31])
        write_sheet(sheet, subset)

    with_contact = [r for r in records if r["phones"] or r["emails"]]
    write_sheet(wb.create_sheet("Tylko z kontaktem"), with_contact)

    on_market = [r for r in records if any(market_links(r, mp_map))]
    write_sheet(wb.create_sheet("Sprzedają na marketplace"), on_market)

    summary = wb.create_sheet("Podsumowanie", 0)
    counts = {t: sum(1 for r in records if r["tier"] == t) for t in "ABCD"}
    rows = [
        ("Baza firm — części samochodowe / demontaż pojazdów", ""),
        ("Data wygenerowania", date.today().isoformat()),
        ("Źródło danych", "pkt.pl — publiczna baza firm (wizytówki firm)"),
        ("", ""),
        ("Grupa A — stacje demontażu", counts["A"]),
        ("Grupa B — auto-szroty / hurtownie części", counts["B"]),
        ("Grupa C — warsztaty / drobni handlarze", counts["C"]),
        ("Grupa D — niesklasyfikowane", counts["D"]),
        ("RAZEM", len(records)),
        ("", ""),
        ("Z telefonem", sum(1 for r in records if r["phones"])),
        ("Z e-mailem", sum(1 for r in records if r["emails"])),
        ("Z WWW", sum(1 for r in records if r["sites"])),
        ("Telefon + e-mail", sum(1 for r in records if r["phones"] and r["emails"])),
        ("Bez żadnego kontaktu", sum(1 for r in records if not r["phones"] and not r["emails"])),
        ("Z linkiem Allegro", sum(1 for r in records if market_links(r, mp_map)[0])),
        ("Z linkiem OLX", sum(1 for r in records if market_links(r, mp_map)[1])),
        ("Z linkiem Otomoto", sum(1 for r in records if market_links(r, mp_map)[2])),
        ("", ""),
        ("Uwaga", "Dane kontaktowe pochodzą z publicznych wizytówek firm."),
        ("Uwaga", "Przed wysyłką masową sprawdź RODO i regulaminy serwisów."),
    ]
    for key, value in rows:
        summary.append([key, value])
    summary.column_dimensions["A"].width = 46
    summary.column_dimensions["B"].width = 62
    for cell in summary["A"]:
        cell.font = Font(bold=True)
    summary["A1"].font = Font(bold=True, size=14)
    summary["A1"].fill = PatternFill("solid", fgColor="DDEBF7")

    wb.save(xlsx_path)
    return csv_path, xlsx_path


def main() -> None:
    ap = argparse.ArgumentParser(description="Scrape PL car-parts / dismantling companies")
    ap.add_argument("--limit-pages", type=int, default=None,
                    help="global page budget (for quick test runs)")
    ap.add_argument("--reuse-raw", action="store_true",
                    help="rebuild export from data/firms/raw.jsonl without scraping")
    ap.add_argument("--append", action="store_true",
                    help="extend existing raw.jsonl instead of overwriting it")
    ap.add_argument("--osm", action="store_true",
                    help="also pull shops with phone/e-mail tags from OpenStreetMap")
    ap.add_argument("--osm-only", action="store_true",
                    help="only merge OpenStreetMap data into the existing raw file")
    ap.add_argument("--plan", choices=["full", "topup"], default="full",
                    help="which query plan to run (default: full)")
    ap.add_argument("--only-both", action="store_true",
                    help="keep only records that have BOTH a phone and an e-mail")
    args = ap.parse_args()

    raw_path = os.path.join(OUT_DIR, "raw.jsonl")
    raw: list[dict] = []
    if (args.reuse_raw or args.osm_only or args.append) and os.path.exists(raw_path):
        with open(raw_path, encoding="utf-8") as fh:
            raw = [json.loads(line) for line in fh if line.strip()]
        print(f"[raw] loaded {len(raw)} rows from {raw_path}")

    if not args.osm_only and not args.reuse_raw:
        plan = TOPUP_PLAN if args.plan == "topup" else PLAN
        new_rows = run_plan(limit_pages=args.limit_pages, plan=plan)
        if args.append and raw:
            print(f"[raw] appending {len(new_rows)} rows to existing {len(raw)}")
        raw = (raw if args.append else []) + new_rows
        with open(raw_path, "w", encoding="utf-8") as fh:
            for row in raw:
                fh.write(json.dumps(row, ensure_ascii=False) + "\n")
        print(f"[raw] saved {len(raw)} rows -> {raw_path}")

    if args.osm or args.osm_only:
        from . import overpass
        if not any(r.get("source") == "OpenStreetMap" for r in raw):
            raw.extend(overpass.scrape())
            with open(raw_path, "w", encoding="utf-8") as fh:
                for row in raw:
                    fh.write(json.dumps(row, ensure_ascii=False) + "\n")
            print(f"[raw] saved {len(raw)} rows (incl. OSM) -> {raw_path}")

    records = dedupe(raw)
    if args.only_both:
        records = [r for r in records if r["phones"] and r["emails"]]
    csv_path, xlsx_path = export(records, suffix="kontakt" if args.only_both else "")
    counts = {t: sum(1 for r in records if r["tier"] == t) for t in "ABCD"}
    print(f"[dedupe] unique={len(records)} by tier={counts}")
    print(f"[http] {http.stats()}")
    print(f"[out] {csv_path}\n[out] {xlsx_path}")


if __name__ == "__main__":
    main()
