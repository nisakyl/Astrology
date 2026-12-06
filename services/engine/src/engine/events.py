"""Rolling event calendar: retrograde and direct stations, sign changes (ingresses),
Amavasya and Purnima, solar and lunar eclipses. Each event is scored for one birth chart
and carries its reminder times (rulebook/events.yaml)."""
import os
from dataclasses import dataclass, field
from datetime import datetime, timedelta

import swisseph as swe

from . import ephemeris as eph, rulebook
from .chart import BirthChart, nakshatra_of

STEP_DAYS = 1.0


@dataclass
class Event:
    kind: str                 # retrograde_station, direct_station, slow/fast_planet_ingress, amavasya, purnima, solar_eclipse, lunar_eclipse
    time_utc: datetime
    planet: str | None
    longitude: float
    sign: int
    nakshatra: int
    house_from_moon: int
    house_from_lagna: int
    detail: str = ""          # e.g. eclipse type
    contacts: list[str] = field(default_factory=list)   # natal points within orb
    flags: list[str] = field(default_factory=list)
    score: str = "low"
    reminders_utc: list[datetime] = field(default_factory=list)
    rule_ids: list[str] = field(default_factory=list)


# ---------- root finding ----------

def _bisect(f, a: float, b: float, tol_days: float = 1 / 1440) -> float:
    """Root of f in [a, b] where f changes sign; to about a minute."""
    fa = f(a)
    while b - a > tol_days:
        m = (a + b) / 2
        fm = f(m)
        if (fa < 0) == (fm < 0):
            a, fa = m, fm
        else:
            b = m
    return (a + b) / 2


def _wrap(x: float) -> float:
    """Map an angle difference to (-180, 180]."""
    return (x + 180) % 360 - 180


# ---------- detectors ----------

def _stations(jd0: float, jd1: float) -> list[tuple[str, float, str]]:
    out = []
    for p in rulebook.load("basics")["retrograde_capable"]:
        speed = lambda jd, p=p: eph.planet(jd, p)[1]
        jd, s = jd0, speed(jd0)
        while jd < jd1:
            nxt = jd + STEP_DAYS
            sn = speed(nxt)
            if (s < 0) != (sn < 0):
                t = _bisect(speed, jd, nxt)
                out.append((p, t, "retrograde_station" if sn < 0 else "direct_station"))
            jd, s = nxt, sn
    return out


def _ingresses(jd0: float, jd1: float) -> list[tuple[str, float, str]]:
    ev = rulebook.load("events")["events"]
    slow = set(ev["slow_planet_ingress"]["planets"])
    fast = set(ev["fast_planet_ingress"]["planets"])
    out = []
    for p in slow | fast:
        lon = lambda jd, p=p: eph.planet(jd, p)[0]
        jd, sign = jd0, eph.sign_of(lon(jd0))
        while jd < jd1:
            nxt = jd + STEP_DAYS
            sn = eph.sign_of(lon(nxt))
            if sn != sign:
                # boundary crossed: the cusp between the two signs
                fwd = (sn - sign) % 12 == 1
                cusp = ((sn - 1) if fwd else sign - 1) * 30.0
                t = _bisect(lambda j: _wrap(lon(j) - cusp), jd, nxt)
                out.append((p, t, "slow_planet_ingress" if p in slow else "fast_planet_ingress"))
            jd, sign = nxt, sn
    return out


def _lunations(jd0: float, jd1: float) -> list[tuple[str | None, float, str]]:
    def elong(jd):
        return (eph.planet(jd, "moon")[0] - eph.planet(jd, "sun")[0]) % 360
    out = []
    jd, e = jd0, elong(jd0)
    while jd < jd1:
        nxt = jd + STEP_DAYS / 2
        en = elong(nxt)
        if en < e:   # wrapped past 0: new moon
            out.append((None, _bisect(lambda j: _wrap(elong(j)), jd, nxt), "amavasya"))
        elif e < 180 <= en:
            out.append((None, _bisect(lambda j: elong(j) - 180, jd, nxt), "purnima"))
        jd, e = nxt, en
    return out


def _eph_flag() -> int:
    return swe.FLG_SWIEPH if os.environ.get("SE_EPHE_PATH") else swe.FLG_MOSEPH


def _eclipse_type(flags: int, solar: bool) -> str:
    if flags & swe.ECL_TOTAL:
        return "total"
    if solar and flags & swe.ECL_ANNULAR_TOTAL:
        return "hybrid"
    if solar and flags & swe.ECL_ANNULAR:
        return "annular"
    if flags & swe.ECL_PARTIAL:
        return "partial"
    return "penumbral"


def _eclipses(jd0: float, jd1: float) -> list[tuple[str | None, float, str, str]]:
    out = []
    for solar in (True, False):
        jd = jd0
        while True:
            if solar:
                res, tret = swe.sol_eclipse_when_glob(jd, _eph_flag())[:2]
            else:
                res, tret = swe.lun_eclipse_when(jd, _eph_flag())[:2]
            t = tret[0]
            if t > jd1:
                break
            out.append(("sun" if solar else "moon", t, "solar_eclipse" if solar else "lunar_eclipse",
                        _eclipse_type(res, solar)))
            jd = t + 1
    return out


# ---------- scoring ----------

def _score(ev: Event, chart: BirthChart, dasha_lords: set[str]) -> None:
    cfg = rulebook.load("config")["orbs_degrees"]
    gochara = rulebook.load("gochara")["planets"]
    eclipse = ev.kind.endswith("eclipse")
    orb = cfg["eclipse_on_natal_point"] if eclipse else cfg["station_on_natal_point"]
    if ev.kind.endswith("station") or eclipse:
        points = {p: pl.longitude for p, pl in chart.placements.items()} | {"lagna": chart.lagna_longitude}
        ev.contacts = [p for p, lon in points.items() if abs(_wrap(ev.longitude - lon)) <= orb]
    birth_nak = chart.placements["moon"].nakshatra
    count = (ev.nakshatra - birth_nak) % 27 + 1
    if count == 1:
        ev.flags.append("on_birth_nakshatra")
    if eclipse and count == 19:
        ev.flags.append("nineteenth_nakshatra")
    if ev.sign in (chart.moon_sign, chart.lagna_sign):
        ev.flags.append("in_moon_or_lagna_sign")
    if ev.planet in dasha_lords:
        ev.flags.append("dasha_lord")
    if ev.planet == "saturn" and "moon" in ev.contacts:
        ev.flags.append("saturn_station_on_natal_moon")
    unfavourable = ev.planet in gochara and ev.house_from_moon not in gochara[ev.planet]["favourable_houses"]

    if ev.kind == "fast_planet_ingress":     # daily-reading material only (events.yaml)
        ev.score = "medium" if "on_birth_nakshatra" in ev.flags else "low"
    elif ev.contacts or {"on_birth_nakshatra", "saturn_station_on_natal_moon", "dasha_lord"} & set(ev.flags):
        ev.score = "high"
    elif eclipse or "in_moon_or_lagna_sign" in ev.flags or ev.kind == "slow_planet_ingress" or unfavourable:
        ev.score = "medium"


def calendar(chart: BirthChart, start: datetime, days: int = 365,
             dasha_lords: set[str] | None = None) -> list[Event]:
    """All tracked events from `start` for `days`, scored for `chart`, sorted by time."""
    jd0 = eph.julian_day(start)
    jd1 = jd0 + days
    raw = ([(p, t, k, "") for p, t, k in _stations(jd0, jd1)]
           + [(p, t, k, "") for p, t, k in _ingresses(jd0, jd1)]
           + [(p, t, k, "") for p, t, k in _lunations(jd0, jd1)]
           + _eclipses(jd0, jd1))
    reminders = rulebook.load("events")["events"]
    lords = dasha_lords if dasha_lords is not None else current_dasha_lords(chart, start)
    out = []
    for planet, t, kind, detail in raw:
        if kind.endswith("eclipse"):
            lon = eph.planet(t, "moon")[0]      # eclipse degree: the Moon's (= Sun's or opposite)
        elif planet:
            lon = eph.planet(t, planet)[0]
        else:
            lon = eph.planet(t, "moon")[0]
        if kind.endswith("ingress"):
            lon = eph.planet(t + 1 / 144, planet)[0]   # 10 min later: safely inside the new sign
        sign = eph.sign_of(lon)
        when = eph.from_julian_day(t)
        ev = Event(kind=kind, time_utc=when, planet=planet if kind not in ("amavasya", "purnima") else None,
                   longitude=lon, sign=sign, nakshatra=nakshatra_of(lon)[0],
                   house_from_moon=eph.house_from(sign, chart.moon_sign),
                   house_from_lagna=eph.house_from(sign, chart.lagna_sign), detail=detail,
                   rule_ids=[f"events.{kind}"])
        _score(ev, chart, lords)
        ev.reminders_utc = [when - timedelta(days=d) for d in reminders[kind]["reminders_days_before"]]
        out.append(ev)
    return sorted(out, key=lambda e: e.time_utc)


def current_dasha_lords(chart: BirthChart, when: datetime) -> set[str]:
    from .dasha import antardashas
    naive = when.replace(tzinfo=None)
    for maha in chart.dashas:
        if maha.start <= naive < maha.end:
            subs = [a for a in antardashas(maha) if a.start <= naive < a.end]
            return {maha.lord} | {a.lord for a in subs}
    return set()
