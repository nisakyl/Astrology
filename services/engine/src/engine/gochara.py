"""Transits (Gochara) from the natal Moon and Lagna, vedha, long periods, double transit,
and the day's Tara Bala and Chandra Bala. Returns facts with rule ids; never prose."""
from dataclasses import dataclass, field
from datetime import datetime

from . import ephemeris as eph, rulebook
from .chart import BirthChart, nakshatra_of

FATHER_SON = {frozenset({"sun", "saturn"}), frozenset({"moon", "mercury"})}


@dataclass
class Transit:
    planet: str
    longitude: float
    sign: int
    nakshatra: int
    retrograde: bool
    house_from_moon: int
    house_from_lagna: int
    favourable: bool
    obstructed_by: list[str]        # vedha: planets cancelling this transit's result
    in_potent_zone: bool
    rule_id: str                    # e.g. gochara.saturn.11


@dataclass
class TransitReport:
    when: datetime
    transits: dict[str, Transit]
    periods: list[dict] = field(default_factory=list)
    double_transit_houses: list[int] = field(default_factory=list)   # from Lagna
    daily: dict = field(default_factory=dict)


def _aspected_signs(planet: str, sign: int) -> set[int]:
    a = rulebook.load("basics")["aspects"]
    counts = set(a["all_planets_full"]) | set(a["special"].get(planet, []))
    return {(sign + c - 2) % 12 + 1 for c in counts}


def _potent(planet_rules: dict, lon: float) -> bool:
    lo, hi = (float(x) for x in planet_rules["most_potent"]["degrees"].split("-"))
    return lo <= lon % 30 < hi


def transits(chart: BirthChart, when: datetime) -> TransitReport:
    rules = rulebook.load("gochara")["planets"]
    jd = eph.julian_day(when)
    pos = eph.all_planets(jd)
    houses_from_moon = {p: eph.house_from(eph.sign_of(lon), chart.moon_sign) for p, (lon, _) in pos.items()}

    out: dict[str, Transit] = {}
    for p, (lon, spd) in pos.items():
        r = rules[p]
        h = houses_from_moon[p]
        fav = h in r["favourable_houses"]
        vedha_house = r["vedha"].get(h) if fav else _reverse_vedha(r["vedha"], h)
        blockers = []
        if vedha_house:
            blockers = [q for q, hq in houses_from_moon.items()
                        if q != p and hq == vedha_house and frozenset({p, q}) not in FATHER_SON]
        sign = eph.sign_of(lon)
        out[p] = Transit(
            planet=p, longitude=lon, sign=sign, nakshatra=nakshatra_of(lon)[0],
            retrograde=spd < 0 and p not in ("rahu", "ketu"),
            house_from_moon=h, house_from_lagna=eph.house_from(sign, chart.lagna_sign),
            favourable=fav, obstructed_by=blockers, in_potent_zone=_potent(r, lon),
            rule_id=f"gochara.{p}.{h}",
        )
    report = TransitReport(when=when, transits=out)
    report.periods = long_periods(out)
    report.double_transit_houses = double_transit(chart, out)
    report.daily = daily_quality(chart, out["moon"])
    return report


def _reverse_vedha(vedha: dict, house: int) -> int | None:
    """For an unfavourable house, the favourable house that obstructs it (paired table)."""
    for good, bad in vedha.items():
        if bad == house:
            return good
    return None


def long_periods(t: dict[str, Transit]) -> list[dict]:
    sat = t["saturn"].house_from_moon
    out = []
    phases = {12: "rising", 1: "peak", 2: "setting"}
    if sat in phases:
        out.append({"period": "sade_sati", "phase": phases[sat], "rule_id": "periods.sade_sati"})
    if sat == 8:
        out.append({"period": "ashtama_shani", "rule_id": "periods.ashtama_shani"})
    if sat == 4:
        out.append({"period": "kantaka_shani", "rule_id": "periods.kantaka_shani"})
    return out


def double_transit(chart: BirthChart, t: dict[str, Transit]) -> list[int]:
    """Houses from Lagna that Jupiter AND Saturn both influence, by occupying or aspecting
    the house itself or the sign holding its lord (periods.double_transit)."""
    signs = rulebook.load("basics")["signs"]
    infl = {}
    for p in ("jupiter", "saturn"):
        infl[p] = {t[p].sign} | _aspected_signs(p, t[p].sign)
    houses = []
    for h in range(1, 13):
        house_sign = (chart.lagna_sign + h - 2) % 12 + 1
        lord = signs[house_sign - 1]["lord"]
        lord_sign = chart.placements[lord].sign
        targets = {house_sign, lord_sign}
        if infl["jupiter"] & targets and infl["saturn"] & targets:
            houses.append(h)
    return houses


def daily_quality(chart: BirthChart, moon: Transit) -> dict:
    d = rulebook.load("daily")
    birth_nak = chart.placements["moon"].nakshatra
    count = (moon.nakshatra - birth_nak) % 27 + 1
    tara = d["tara_bala"]["taras"][(count - 1) % 9]
    cb = d["chandra_bala"]
    h = moon.house_from_moon
    chandra = "favourable" if h in cb["favourable"] else "middling" if h in cb["middling"] else "unfavourable"
    return {
        "tara": tara["name"], "tara_quality": tara["quality"], "tara_round": (count - 1) // 9 + 1,
        "chandra_bala": chandra, "chandrashtama": h == 8,
        "moon_house_from_moon": h, "rule_ids": ["daily.tara_bala", "daily.chandra_bala"],
    }
