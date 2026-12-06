"""Facts for the reading prompt: everything Claude may use, already calculated, with the
rulebook text each fact rests on. Claude interprets this; it never calculates."""
from datetime import datetime, timedelta

from . import events, gochara, rulebook
from .chart import BirthChart
from .dasha import antardashas

SIGNS = [s["key"].title() for s in rulebook.load("basics")["signs"]]


def _sign(n: int) -> str:
    return SIGNS[n - 1]


def chart_summary(c: BirthChart) -> dict:
    return {
        "lagna": f"{_sign(c.lagna_sign)} {c.lagna_longitude % 30:.1f} deg",
        "moon_sign": _sign(c.moon_sign),
        "birth_nakshatra": c.placements["moon"].nakshatra_name,
        "placements": [
            {"planet": p.planet, "sign": _sign(p.sign), "house": p.house, "nakshatra": p.nakshatra_name,
             "retrograde": p.retrograde, "dignity": p.dignity}
            for p in c.placements.values()
        ],
        "warnings": c.warnings,
    }


def running_dasha(c: BirthChart, when: datetime) -> dict:
    naive = when.replace(tzinfo=None)
    for maha in c.dashas:
        if maha.start <= naive < maha.end:
            sub = next(a for a in antardashas(maha) if a.start <= naive < a.end)
            return {"mahadasha": maha.lord, "mahadasha_until": maha.end.date().isoformat(),
                    "antardasha": sub.lord, "antardasha_until": sub.end.date().isoformat(),
                    "rule_ids": ["dasha.vimshottari", "dasha.interpretation_weight"]}
    return {}


def transit_facts(c: BirthChart, when: datetime) -> dict:
    g = rulebook.load("gochara")["planets"]
    r = gochara.transits(c, when)
    planets = []
    for t in r.transits.values():
        rules = g[t.planet]
        source = g[rules["same_as"]] if "same_as" in rules else rules
        planets.append({
            "planet": t.planet, "sign": _sign(t.sign), "retrograde": t.retrograde,
            "house_from_moon": t.house_from_moon, "house_from_lagna": t.house_from_lagna,
            "favourable_from_moon": t.favourable, "cancelled_by_vedha": t.obstructed_by,
            "in_most_potent_part": t.in_potent_zone,
            "classical_keywords": source["classical_results"][t.house_from_moon],
            "rule_id": t.rule_id,
        })
    period_rules = rulebook.load("periods")["periods"]
    periods = [{**p, "rule": period_rules[p["period"]]["rule"]} for p in r.periods]
    dt = period_rules["double_transit"]
    return {
        "planets": planets,
        "long_periods": periods,
        "double_transit_houses_from_lagna": r.double_transit_houses,
        "double_transit_rule": dt["rule"],
        "day_quality": r.daily,
    }


def event_facts(c: BirthChart, when: datetime, days: int = 30, min_score: str = "medium") -> list[dict]:
    order = {"low": 0, "medium": 1, "high": 2}
    ev_rules = rulebook.load("events")["events"]
    out = []
    for e in events.calendar(c, when, days):
        if order[e.score] < order[min_score]:
            continue
        rules = ev_rules[e.kind].get("interpretation", [])
        if isinstance(rules, str):          # "same as ..."
            rules = ev_rules["solar_eclipse"]["interpretation"]
        out.append({
            "kind": e.kind, "planet": e.planet, "detail": e.detail, "time_utc": e.time_utc.isoformat(),
            "sign": _sign(e.sign), "house_from_moon": e.house_from_moon, "house_from_lagna": e.house_from_lagna,
            "touches_natal": e.contacts, "flags": e.flags, "importance": e.score,
            "rules": [r["rule"] for r in rules if isinstance(r, dict)],
        })
    return out


def build(c: BirthChart, when: datetime) -> dict:
    return {
        "date_utc": when.date().isoformat(),
        "system": "Vedic, sidereal Lahiri, Whole Sign houses",
        "chart": chart_summary(c),
        "dasha": running_dasha(c, when),
        "transits": transit_facts(c, when),
        "upcoming_events": event_facts(c, when, days=30),
        "events_next_12_months_high": event_facts(c, when, days=365, min_score="high"),
    }


def guidelines() -> str:
    return (rulebook.RULEBOOK_DIR / "interpretation_guidelines.md").read_text(encoding="utf-8")


def glossary() -> dict:
    return rulebook.load("glossary")
