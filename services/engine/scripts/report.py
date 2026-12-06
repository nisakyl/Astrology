"""Print a chart, today's transits and the event calendar for a birth profile.

Usage: python scripts/report.py profile.yaml
profile.yaml (keep personal profiles out of git; see .gitignore):
  local_time: "2003-01-30 22:00"
  tz: Europe/Istanbul
  latitude: 40.21
  longitude: 28.98
"""
import sys
from datetime import datetime, timezone
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from engine import chart, events, gochara, rulebook  # noqa: E402

SIGNS = [s["key"].title() for s in rulebook.load("basics")["signs"]]


def main(path: str) -> None:
    p = yaml.safe_load(open(path))
    c = chart.build(datetime.strptime(p["local_time"], "%Y-%m-%d %H:%M"), p["tz"], p["latitude"], p["longitude"])
    print(f"Birth (UTC) {c.birth_utc}  ayanamsa {c.ayanamsa:.4f}")
    print(f"Lagna {SIGNS[c.lagna_sign - 1]} {c.lagna_longitude % 30:.2f}  Moon sign {SIGNS[c.moon_sign - 1]}")
    for pl in c.placements.values():
        print(f"  {pl.planet:8} {SIGNS[pl.sign - 1]:12} {pl.degree_in_sign:6.2f}  {pl.nakshatra_name:18} p{pl.pada}"
              f"  H{pl.house:<2} {'R' if pl.retrograde else ' '} {pl.dignity or ''}")
    print("Mahadashas:", ", ".join(f"{d.lord} {d.start.date()}" for d in c.dashas[:6]))
    for w in c.warnings:
        print("WARNING:", w)
    now = datetime.now(timezone.utc)
    r = gochara.transits(c, now)
    print(f"\nTransits {now:%Y-%m-%d}: periods {r.periods}, double transit houses {r.double_transit_houses}")
    print("Daily:", r.daily)
    for t in r.transits.values():
        print(f"  {t.planet:8} {SIGNS[t.sign - 1]:12} from Moon H{t.house_from_moon:<2} from Lagna H{t.house_from_lagna:<2}"
              f" {'good' if t.favourable else '    '} {'vedha:' + ','.join(t.obstructed_by) if t.obstructed_by else ''}")
    print("\nEvents (medium and high):")
    for e in events.calendar(c, now):
        if e.score != "low":
            print(f"  {e.time_utc:%Y-%m-%d %H:%M} {e.kind:20} {e.planet or '':8} {e.detail:9} {SIGNS[e.sign - 1]:12}"
                  f" H{e.house_from_moon:<2} {e.score:6} {e.contacts} {e.flags}")


if __name__ == "__main__":
    main(sys.argv[1])
