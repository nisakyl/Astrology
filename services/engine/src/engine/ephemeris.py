"""Swiss Ephemeris wrapper: sidereal (Lahiri) positions, speeds, Lagna.

Uses the Swiss Ephemeris data files when SE_EPHE_PATH points to them, otherwise the
built-in Moshier ephemeris (sub-arcsecond for planets, a few arcseconds for the Moon),
which is ample for sign, nakshatra and house work.
"""
import os
from datetime import datetime, timedelta, timezone

import swisseph as swe

from . import rulebook

PLANET_IDS = {
    "sun": swe.SUN, "moon": swe.MOON, "mars": swe.MARS, "mercury": swe.MERCURY,
    "jupiter": swe.JUPITER, "venus": swe.VENUS, "saturn": swe.SATURN,
}
_AYANAMSA = {"lahiri": swe.SIDM_LAHIRI, "raman": swe.SIDM_RAMAN, "krishnamurti": swe.SIDM_KRISHNAMURTI}


FLAGS = swe.FLG_SIDEREAL | swe.FLG_SPEED


def _setup() -> None:
    """Apply ephemeris path and ayanamsa. Swiss Ephemeris keeps these settings per thread
    (web servers call from worker threads), so every public function calls this first."""
    if os.environ.get("SE_EPHE_PATH"):
        swe.set_ephe_path(os.environ["SE_EPHE_PATH"])
    swe.set_sid_mode(_AYANAMSA[rulebook.load("config")["ayanamsa"]["value"]])


def node_id() -> int:
    return swe.MEAN_NODE if rulebook.load("config")["lunar_nodes"]["value"] == "mean" else swe.TRUE_NODE


def julian_day(dt: datetime) -> float:
    """Julian day (UT) for an aware datetime."""
    u = dt.astimezone(timezone.utc)
    return swe.julday(u.year, u.month, u.day, u.hour + u.minute / 60 + u.second / 3600)


J2000 = datetime(2000, 1, 1, 12, tzinfo=timezone.utc)   # JD 2451545.0


def from_julian_day(jd: float) -> datetime:
    """Aware UTC datetime for a Julian day (UT), to the second."""
    return (J2000 + timedelta(days=jd - 2451545.0)).replace(microsecond=0)


def planet(jd: float, name: str) -> tuple[float, float]:
    """(sidereal longitude, speed in deg/day) for a planet, Rahu or Ketu."""
    _setup()
    if name in ("rahu", "ketu"):
        xx = swe.calc_ut(jd, node_id(), FLAGS)[0]   # [0]: works with pyswisseph and pysweph
        lon = xx[0] if name == "rahu" else (xx[0] + 180) % 360
        return lon, xx[3]
    xx = swe.calc_ut(jd, PLANET_IDS[name], FLAGS)[0]
    return xx[0], xx[3]


def all_planets(jd: float) -> dict[str, tuple[float, float]]:
    return {p: planet(jd, p) for p in rulebook.load("basics")["planets"]}


def lagna(jd: float, lat: float, lon: float) -> float:
    """Sidereal ascendant longitude."""
    _setup()
    ascmc = swe.houses_ex(jd, lat, lon, b"W", swe.FLG_SIDEREAL)[1]
    return ascmc[0]


def ayanamsa(jd: float) -> float:
    _setup()
    return swe.get_ayanamsa_ut(jd)


def sign_of(lon: float) -> int:
    """Sign number 1-12."""
    return int(lon % 360 // 30) + 1


def house_from(sign: int, reference_sign: int) -> int:
    """Whole Sign house of `sign` counted from `reference_sign` (reference = 1)."""
    return (sign - reference_sign) % 12 + 1
