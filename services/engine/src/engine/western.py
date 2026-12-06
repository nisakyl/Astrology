"""Western (tropical) chart, for people who know their "Sun sign" from Western astrology.

Shown next to the Vedic chart so the two can be compared: same sky, different zodiac.
Tropical zodiac, Placidus houses (the common Western default; Porphyry above the polar
circles where Placidus is undefined). Interpretation stays Vedic: this is reference only.
"""
from datetime import datetime
from zoneinfo import ZoneInfo

import swisseph as swe

from . import ephemeris as eph

SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
         "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
ELEMENT = ["fire", "earth", "air", "water"]
MODALITY = ["cardinal", "fixed", "mutable"]
IDS = {"sun": swe.SUN, "moon": swe.MOON, "mercury": swe.MERCURY, "venus": swe.VENUS, "mars": swe.MARS,
       "jupiter": swe.JUPITER, "saturn": swe.SATURN, "uranus": swe.URANUS, "neptune": swe.NEPTUNE,
       "pluto": swe.PLUTO}


def _pos(lon: float) -> dict:
    i = int(lon % 360 // 30)
    return {"sign": SIGNS[i], "degree": round(lon % 30, 1), "element": ELEMENT[i % 4], "modality": MODALITY[i % 3]}


def _house(lon: float, cusps: list[float]) -> int:
    for h in range(12):
        a, b = cusps[h], cusps[(h + 1) % 12]
        if (lon - a) % 360 < (b - a) % 360:
            return h + 1
    return 12


def build(local_birth: datetime, tz: str, latitude: float, longitude: float) -> dict:
    jd = eph.julian_day(local_birth.replace(tzinfo=ZoneInfo(tz)))
    eph._setup()                                   # ephemeris path; tropical calls ignore sid mode
    system = b"P" if abs(latitude) < 66 else b"O"
    cusps, ascmc = swe.houses_ex(jd, latitude, longitude, system, 0)[:2]
    cusps = list(cusps)[-12:]
    ayan = eph.ayanamsa(jd)
    planets = []
    for name, pid in IDS.items():
        xx = swe.calc_ut(jd, pid, swe.FLG_SPEED)[0]
        lon = xx[0]
        planets.append({"planet": name, **_pos(lon), "house": _house(lon, cusps), "retrograde": xx[3] < 0,
                        "vedic_sign": SIGNS[int((lon - ayan) % 360 // 30)]})
    by = {p["planet"]: p for p in planets}
    asc, mc = ascmc[0], ascmc[1]
    elements = {e: sum(1 for p in planets[:7] if p["element"] == e) for e in ELEMENT}
    return {
        "system": "Western, tropical zodiac, " + ("Placidus" if system == b"P" else "Porphyry") + " houses",
        "big_three": {"sun": by["sun"]["sign"], "moon": by["moon"]["sign"], "rising": SIGNS[int(asc // 30)]},
        "ascendant": _pos(asc), "midheaven": _pos(mc),
        "planets": planets,
        "elements_classical_planets": elements,
        "ayanamsa_deg": round(ayan, 2),
        "note": "Western signs are about %.0f degrees ahead of Vedic (sidereal) signs, so many placements "
                "fall one sign earlier in the Vedic chart. Same sky, two zodiacs." % ayan,
    }
