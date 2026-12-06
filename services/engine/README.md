# Engine (step 2)

Python service that computes everything the app shows. It reads `../../rulebook/` and never
interprets in prose; it returns facts and rule ids.

| Module | Job | State |
| --- | --- | --- |
| `rulebook.py` | Load the rulebook YAML | done |
| `dasha.py` | Vimshottari mahadashas and antardashas | done |
| `ephemeris.py` | Swiss Ephemeris wrapper: sidereal Lahiri positions, speeds | step 2 |
| `chart.py` | Birth chart: Lagna, Whole Sign houses, nakshatras | step 2 |
| `gochara.py` | Transits from Moon and Lagna, vedha, Ashtakavarga, periods | step 2 |
| `events.py` | 12-month event calendar: stations, eclipses, lunations, ingresses | step 2 |
| `api.py` | FastAPI endpoints for the web app | step 2 |

Verification: results must match Jagannatha Hora and Drik Panchang for the test charts.

```
pip install -e ".[dev]"
python3 -m pytest
```
