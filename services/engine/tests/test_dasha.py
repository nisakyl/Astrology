from datetime import datetime, timedelta

from engine import dasha

BIRTH = datetime(2000, 1, 1, 12, 0)


def test_start_of_ashwini_gives_full_ketu():
    lord, left = dasha.birth_dasha(0.0)
    assert lord == "ketu" and abs(left - 7) < 1e-9


def test_middle_of_ashwini_gives_half_ketu():
    lord, left = dasha.birth_dasha(360 / 54)        # 6 deg 40 min
    assert lord == "ketu" and abs(left - 3.5) < 1e-9


def test_rohini_is_moon_dasha():
    lord, _ = dasha.birth_dasha(45.0)                # Rohini spans 40 to 53.33 deg
    assert lord == "moon"


def test_mahadashas_are_contiguous_and_cover_120_years():
    ps = dasha.mahadashas(0.0, BIRTH)
    assert ps[0].start == BIRTH
    for a, b in zip(ps, ps[1:]):
        assert a.end == b.start
    total_days = (ps[-1].end - ps[0].start) / timedelta(days=1)
    assert abs(total_days - 120 * 365.25) < 1e-6


def test_antardashas_start_with_own_lord_and_fill_the_mahadasha():
    maha = dasha.mahadashas(0.0, BIRTH)[1]          # Venus
    subs = dasha.antardashas(maha)
    assert subs[0].lord == "venus" and subs[0].start == maha.start
    assert len(subs) == 9
