"""Consistency checks for the rulebook. Run: python3 -m pytest tests/"""
from pathlib import Path

import yaml

RULEBOOK = Path(__file__).resolve().parent.parent / "rulebook"
STATUSES = {"verified", "secondary", "to_verify", "app_setting"}


def load(name):
    with open(RULEBOOK / name, encoding="utf-8") as f:
        return yaml.safe_load(f)


def walk(node):
    """Yield every dict in a nested structure."""
    if isinstance(node, dict):
        yield node
        for v in node.values():
            yield from walk(v)
    elif isinstance(node, list):
        for v in node:
            yield from walk(v)


def test_all_yaml_files_parse():
    files = list(RULEBOOK.glob("*.yaml"))
    assert len(files) >= 9
    for f in files:
        assert load(f.name) is not None, f.name


def test_every_cited_source_exists_and_status_is_valid():
    source_ids = {s["id"] for s in load("sources.yaml")["sources"]}
    for f in RULEBOOK.glob("*.yaml"):
        for d in walk(load(f.name)):
            for key in ("source", "source_default"):
                for ref in d.get(key, []) or []:
                    assert ref["id"] in source_ids, f"{f.name}: unknown source {ref['id']}"
            if "status" in d:
                assert d["status"] in STATUSES, f"{f.name}: bad status {d['status']}"


def test_vimshottari_totals_and_nakshatra_lords():
    v = load("dasha.yaml")["vimshottari"]
    order = [x["lord"] for x in v["order_and_years"]]
    assert sum(x["years"] for x in v["order_and_years"]) == v["total_years"] == 120
    assert len(set(order)) == 9
    naks = load("basics.yaml")["nakshatras"]
    assert len(naks) == 27
    for i, n in enumerate(naks):
        assert n["n"] == i + 1
        assert n["lord"] == order[i % 9], n["name"]


def test_gochara_tables_are_complete():
    basics = load("basics.yaml")
    g = load("gochara.yaml")["planets"]
    assert set(g) == set(basics["planets"])
    for planet, p in g.items():
        fav = p["favourable_houses"]
        assert all(1 <= h <= 12 for h in fav), planet
        assert set(p["vedha"]) == set(fav), f"{planet}: vedha must cover each favourable house"
        assert all(1 <= h <= 12 for h in p["vedha"].values()), planet
        if "classical_results" in p:
            assert set(p["classical_results"]) == set(range(1, 13)), planet


def test_signs_and_glossary_cover_each_other():
    basics = load("basics.yaml")
    gl = load("glossary.yaml")
    assert [s["n"] for s in basics["signs"]] == list(range(1, 13))
    assert {s["key"] for s in basics["signs"]} == set(gl["signs"])
    assert set(basics["planets"]) == set(gl["planets"])
    for section in ("terms", "planets", "signs"):
        for key, val in gl[section].items():
            assert val.get("en") and val.get("tr"), f"{section}.{key} needs en and tr"


def test_daily_tables():
    d = load("daily.yaml")
    assert [t["n"] for t in d["tara_bala"]["taras"]] == list(range(1, 10))
    cb = d["chandra_bala"]
    houses = cb["favourable"] + cb["middling"] + cb["unfavourable"]
    assert sorted(houses) == list(range(1, 13))
