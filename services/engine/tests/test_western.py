"""Western chart: known tropical positions."""
from datetime import datetime

from engine import western


def test_j2000_tropical_sun_capricorn():
    w = western.build(datetime(2000, 1, 1, 12, 0), "UTC", 51.5, 0.0)
    assert w["big_three"]["sun"] == "Capricorn"          # Sun at about 280.4 deg tropical
    sun = next(p for p in w["planets"] if p["planet"] == "sun")
    assert abs(sun["degree"] - 10.4) < 0.2 and sun["vedic_sign"] == "Sagittarius"
    assert 1 <= sun["house"] <= 12 and len(w["planets"]) == 10
