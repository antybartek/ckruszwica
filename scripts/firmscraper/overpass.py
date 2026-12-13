"""OpenStreetMap (Overpass) source: shops with phone/e-mail tags.

OSM is ODbL-licensed; attribution is included in the export notes. Coverage of
e-mail tags is low, so this source mainly supplements positions lacking a
website (small workshops, breakers operating from a yard).
"""
from __future__ import annotations

import json
import urllib.parse

from .http import fetch

ENDPOINT = "https://overpass.osm.ch/api/interpreter"

QUERY = """
[out:json][timeout:240];
area["ISO3166-1"="PL"][admin_level=2]->.a;
(
  nwr["shop"~"^(car_parts|car_repair|car)$"]["phone"](area.a);
  nwr["shop"~"^(car_parts|car_repair|car)$"]["contact:phone"](area.a);
  nwr["shop"~"^(car_parts|car_repair|car)$"]["email"](area.a);
  nwr["shop"~"^(car_parts|car_repair|car)$"]["contact:email"](area.a);
);
out center tags;
"""


def _tag(tags: dict, *names: str) -> str:
    for name in names:
        value = (tags.get(name) or "").strip()
        if value:
            return value
    return ""


def scrape(log=print) -> list[dict]:
    raw = fetch(ENDPOINT, timeout=300, data=urllib.parse.urlencode({"data": QUERY}).encode())
    if not raw:
        log("  [osm] failed")
        return []
    try:
        payload = json.loads(raw)
    except ValueError:
        log("  [osm] bad JSON")
        return []

    rows = []
    for el in payload.get("elements", []):
        tags = el.get("tags") or {}
        name = _tag(tags, "name")
        if not name:
            continue
        city = _tag(tags, "addr:city")
        street = " ".join(x for x in (_tag(tags, "addr:street"), _tag(tags, "addr:housenumber")) if x)
        phone = _tag(tags, "contact:phone", "phone", "mobile")
        email = _tag(tags, "contact:email", "email")
        website = _tag(tags, "contact:website", "website", "url")
        if not (phone or email):
            continue
        rows.append(
            {
                "company_id": f"osm-{el.get('type')}-{el.get('id')}",
                "name": name,
                "phone": phone,
                "email": email,
                "website": website,
                "street": street,
                "city": city,
                "category": "OSM " + _tag(tags, "shop", "amenity"),
                "snippet": _tag(tags, "description")[:300],
                "profile_url": f"https://www.openstreetmap.org/{el.get('type')}/{el.get('id')}",
                "query": "openstreetmap",
                "query_tier": None,
                "region": _tag(tags, "addr:state"),
                "source": "OpenStreetMap",
            }
        )
    log(f"  [osm] rows with contact={len(rows)}")
    return rows
