# Astrology

A personal Vedic astrology consultant: daily readings, important dates and reminders,
in English and Turkish. Website first, built to grow into a public product.

| Folder | What it is |
| --- | --- |
| `rulebook/` | Every astrological rule the app applies, with sources |
| `services/engine/` | Python calculation engine (Swiss Ephemeris, sidereal Lahiri, Whole Sign) |
| `services/readings/` | Claude-written readings and reminders, English and Turkish |
| `apps/web/` | Next.js website |
| `docs/` | Architecture and decisions |
| `tests/` | Rulebook consistency checks |

Principle: the engine computes all positions and dates; Claude only interprets them, citing the rulebook.
See `docs/architecture.md`.

```
python3 -m pytest tests/                 # rulebook
cd services/engine && python3 -m pytest  # engine
```
