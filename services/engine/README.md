# Engine (step 2)

Python service that computes everything the app shows. It reads `../../rulebook/` and never
interprets in prose; it returns facts and rule ids.

| Module | Job | State |
| --- | --- | --- |
| `rulebook.py` | Load the rulebook YAML | done |
| `dasha.py` | Vimshottari mahadashas and antardashas | done |
| `ephemeris.py` | Swiss Ephemeris wrapper: sidereal Lahiri positions, speeds | done |
| `chart.py` | Birth chart: Lagna, Whole Sign houses, nakshatras | done |
| `gochara.py` | Transits from Moon and Lagna, vedha, Ashtakavarga, periods | done |
| `events.py` | 12-month event calendar: stations, eclipses, lunations, ingresses | done |
| `api.py` | FastAPI endpoints for the web app | done |

Verification: `tests/test_engine.py` checks Lahiri ayanamsa, NASA 2027 eclipses and Drik Panchang
2026-27 Saturn ingress and Jupiter station times (agreement within about an hour; slow planets move
seconds of arc in that time). Without Swiss Ephemeris data files (`SE_EPHE_PATH`) the built-in Moshier
ephemeris is used, which is accurate enough for sign, nakshatra and house work.

Print a full report for a birth profile (keep personal profiles in the gitignored `profiles/` folder):

```
python scripts/report.py profiles/me.profile.yaml
```

Not yet built: Ashtakavarga bindu tables (rulebook status `to_verify`), Saptashalaka chakra.

```
pip install -e ".[dev]"
python3 -m pytest
```
