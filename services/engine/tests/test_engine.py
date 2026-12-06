"""Engine checks against public reference values (no personal data)."""
from datetime import datetime, timezone

from engine import chart, ephemeris as eph, events, gochara

# Public reference chart: J2000 epoch at Greenwich.
J2000 = datetime(2000, 1, 1, 12, 0)


def test_lahiri_ayanamsa_at_j2000():
    jd = eph.julian_day(datetime(2000, 1, 1, 12, tzinfo=timezone.utc))
    assert abs(jd - 2451545.0) < 1e-9
    assert abs(eph.ayanamsa(jd) - 23.857) < 0.01          # Lahiri ~23 deg 51.4 min


def test_sidereal_sun_at_j2000():
    jd = eph.julian_day(datetime(2000, 1, 1, 12, tzinfo=timezone.utc))
    lon, _ = eph.planet(jd, "sun")
    assert abs(lon - (280.37 - 23.857)) < 0.02            # apparent tropical Sun ~280 deg 22 min


def test_whole_sign_houses():
    assert eph.house_from(1, 1) == 1
    assert eph.house_from(12, 1) == 12
    assert eph.house_from(1, 12) == 2


def test_chart_structure():
    c = chart.build(J2000, "UTC", 51.48, 0.0)
    assert set(c.placements) == {"sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"}
    assert abs(((c.placements["ketu"].longitude - c.placements["rahu"].longitude) % 360) - 180) < 1e-6
    for p in c.placements.values():
        assert p.house == eph.house_from(p.sign, c.lagna_sign)
    assert c.dashas[0].start <= J2000 < c.dashas[0].end


def test_known_events_2027():
    c = chart.build(J2000, "UTC", 51.48, 0.0)
    evs = events.calendar(c, datetime(2027, 1, 1, tzinfo=timezone.utc), 365)
    eclipses = [(e.kind, e.time_utc.date().isoformat(), e.detail) for e in evs if e.kind.endswith("eclipse")]
    # NASA eclipse catalogue, 2027
    assert ("solar_eclipse", "2027-02-06", "annular") in eclipses
    assert ("solar_eclipse", "2027-08-02", "total") in eclipses
    assert ("lunar_eclipse", "2027-02-20", "penumbral") in eclipses
    assert sum(e.kind == "amavasya" for e in evs) in (12, 13)
    assert sum(e.kind == "purnima" for e in evs) in (12, 13)
    merc = [e for e in evs if e.kind == "retrograde_station" and e.planet == "mercury"]
    assert len(merc) == 3


def test_transits_report_has_every_planet():
    c = chart.build(J2000, "UTC", 51.48, 0.0)
    r = gochara.transits(c, datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert len(r.transits) == 9
    assert r.daily["tara"] and r.daily["chandra_bala"] in ("favourable", "middling", "unfavourable")
    assert r.transits["saturn"].sign == 12                # Saturn in sidereal Pisces in Dec 2026


def test_matches_drik_panchang_within_two_hours():
    """Drik Panchang 2027 Shani transit and 2026 Guru retrograde pages (times converted to UTC)."""
    c = chart.build(J2000, "UTC", 51.48, 0.0)
    evs = events.calendar(c, datetime(2026, 12, 1, tzinfo=timezone.utc), 400)

    def near(kind, planet, ref):
        return any(e.kind == kind and e.planet == planet
                   and abs((e.time_utc - ref).total_seconds()) < 2 * 3600 for e in evs)

    assert near("slow_planet_ingress", "saturn", datetime(2027, 6, 3, 0, 53, tzinfo=timezone.utc))
    assert near("slow_planet_ingress", "saturn", datetime(2027, 10, 20, 0, 35, tzinfo=timezone.utc))
    assert near("retrograde_station", "jupiter", datetime(2026, 12, 13, 0, 55, tzinfo=timezone.utc))
    assert near("direct_station", "jupiter", datetime(2027, 4, 13, 2, 10, tzinfo=timezone.utc))


def test_ayanamsa_is_applied_in_worker_threads():
    """Swiss Ephemeris settings are per thread; web servers compute in worker threads."""
    from concurrent.futures import ThreadPoolExecutor
    jd = eph.julian_day(datetime(2000, 1, 1, 12, tzinfo=timezone.utc))
    with ThreadPoolExecutor(1) as pool:
        value = pool.submit(eph.ayanamsa, jd).result()
    assert abs(value - 23.857) < 0.01


def test_facts_for_reading_prompt():
    from engine import facts
    c = chart.build(J2000, "UTC", 51.48, 0.0)
    f = facts.build(c, datetime(2026, 12, 6, tzinfo=timezone.utc))
    assert f["dasha"]["mahadasha"] and f["dasha"]["antardasha"]
    assert len(f["transits"]["planets"]) == 9
    assert all(p["classical_keywords"] for p in f["transits"]["planets"])
    assert "Ground rules" in facts.guidelines()
