"""Birth chart: Lagna, Whole Sign houses, nakshatras, dashas."""
from dataclasses import dataclass, field
from datetime import datetime
from zoneinfo import ZoneInfo

from . import dasha, ephemeris as eph, rulebook

NAK_SPAN = 360 / 27


@dataclass
class Placement:
    planet: str
    longitude: float
    sign: int
    degree_in_sign: float
    nakshatra: int          # 1-27
    nakshatra_name: str
    pada: int               # 1-4
    house: int              # Whole Sign house from Lagna
    retrograde: bool
    dignity: str | None     # exalted, debilitated, own or None


@dataclass
class BirthChart:
    birth_utc: datetime
    latitude: float
    longitude: float
    julian_day: float
    ayanamsa: float
    lagna_longitude: float
    lagna_sign: int
    moon_sign: int
    placements: dict[str, Placement]
    dashas: list[dasha.Period] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def nakshatra_of(lon: float) -> tuple[int, int, float]:
    """(nakshatra 1-27, pada 1-4, degrees into the nakshatra)."""
    lon %= 360
    idx = int(lon // NAK_SPAN)
    into = lon - idx * NAK_SPAN
    return idx + 1, int(into // (NAK_SPAN / 4)) + 1, into


def dignity(planet: str, sign: int) -> str | None:
    b = rulebook.load("basics")
    ex = b["exaltation"].get(planet)
    if isinstance(ex, dict):
        if sign == ex["sign"]:
            return "exalted"
        if sign == (ex["sign"] + 5) % 12 + 1:
            return "debilitated"
    if b["signs"][sign - 1]["lord"] == planet:
        return "own"
    return None


def placement(planet: str, lon: float, speed: float, lagna_sign: int) -> Placement:
    names = rulebook.load("basics")["nakshatras"]
    sign = eph.sign_of(lon)
    nak, pada, _ = nakshatra_of(lon)
    retro = speed < 0 and planet not in ("rahu", "ketu")
    return Placement(planet, lon, sign, lon % 30, nak, names[nak - 1]["name"], pada,
                     eph.house_from(sign, lagna_sign), retro, dignity(planet, sign))


def build(local_birth: datetime, tz: str, latitude: float, longitude: float) -> BirthChart:
    """Birth chart from a naive local birth time, IANA time zone and coordinates."""
    birth = local_birth.replace(tzinfo=ZoneInfo(tz))
    jd = eph.julian_day(birth)
    asc = eph.lagna(jd, latitude, longitude)
    lagna_sign = eph.sign_of(asc)
    places = {p: placement(p, lon, spd, lagna_sign) for p, (lon, spd) in eph.all_planets(jd).items()}
    moon = places["moon"]
    chart = BirthChart(
        birth_utc=eph.from_julian_day(jd), latitude=latitude, longitude=longitude, julian_day=jd,
        ayanamsa=eph.ayanamsa(jd), lagna_longitude=asc, lagna_sign=lagna_sign,
        moon_sign=moon.sign, placements=places,
    )
    chart.dashas = dasha.mahadashas(moon.longitude, chart.birth_utc.replace(tzinfo=None))
    chart.warnings = sensitivity_warnings(chart)
    return chart


def sensitivity_warnings(chart: BirthChart) -> list[str]:
    """Flag results that would change if the birth time were off by a few minutes."""
    out = []
    _, _, into = nakshatra_of(chart.placements["moon"].longitude)
    minutes_per_degree = 24 * 60 / 13.2           # Moon moves about 13.2 deg a day
    to_edge = min(into, NAK_SPAN - into)
    if to_edge < 0.5:
        out.append(f"Moon is {to_edge:.2f} deg from a nakshatra boundary (about "
                   f"{to_edge * minutes_per_degree:.0f} min of birth time): birth nakshatra and "
                   "starting dasha depend on an accurate birth time.")
    lagna_into = chart.lagna_longitude % 30
    if min(lagna_into, 30 - lagna_into) < 1.0:
        out.append("Lagna is within 1 deg of a sign boundary: houses depend on an accurate birth time.")
    return out
