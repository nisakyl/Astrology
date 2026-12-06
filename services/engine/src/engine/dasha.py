"""Vimshottari dasha from the natal Moon's sidereal longitude (rulebook/dasha.yaml)."""
from dataclasses import dataclass
from datetime import datetime, timedelta

from . import rulebook

NAKSHATRA_SPAN = 360 / 27


@dataclass(frozen=True)
class Period:
    lord: str
    start: datetime
    end: datetime


def _order() -> list[tuple[str, float]]:
    v = rulebook.load("dasha")["vimshottari"]
    return [(x["lord"], float(x["years"])) for x in v["order_and_years"]]


def _year_days() -> float:
    return float(rulebook.load("config")["dasha_year_days"]["value"])


def birth_dasha(moon_longitude: float) -> tuple[str, float]:
    """Return (lord of the dasha running at birth, years of it remaining)."""
    lon = moon_longitude % 360
    nak_index = int(lon // NAKSHATRA_SPAN)          # 0..26
    lord = rulebook.load("basics")["nakshatras"][nak_index]["lord"]
    fraction_left = 1 - (lon - nak_index * NAKSHATRA_SPAN) / NAKSHATRA_SPAN
    years = dict(_order())[lord]
    return lord, fraction_left * years


def mahadashas(moon_longitude: float, birth: datetime, count: int = 9) -> list[Period]:
    """Mahadasha periods from birth; the first is the partial one running at birth."""
    order = _order()
    lords = [l for l, _ in order]
    years = dict(order)
    day = _year_days()
    lord, remaining = birth_dasha(moon_longitude)
    i = lords.index(lord)
    # Start of the first dasha is before birth: back-date by the elapsed part.
    start = birth - timedelta(days=(years[lord] - remaining) * day)
    periods = []
    for k in range(count):
        l = lords[(i + k) % 9]
        end = start + timedelta(days=years[l] * day)
        periods.append(Period(l, start, end))
        start = end
    return periods


def antardashas(maha: Period) -> list[Period]:
    """Sub-periods within a mahadasha, starting with its own lord."""
    order = _order()
    lords = [l for l, _ in order]
    years = dict(order)
    total = years[maha.lord]
    span = maha.end - maha.start
    i = lords.index(maha.lord)
    start = maha.start
    out = []
    for k in range(9):
        l = lords[(i + k) % 9]
        end = start + span * (years[l] / 120)
        out.append(Period(l, start, end))
        start = end
    assert abs((out[-1].end - maha.end).total_seconds()) < 1, total
    return out
