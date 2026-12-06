# Astrology

A personal Vedic astrology consultant: daily readings, important dates and reminders,
in English and Turkish. Website first, built to grow into a public product.

- `rulebook/`: every astrological rule the app applies, with sources (start with `rulebook/README.md`)
- `tests/`: consistency checks (`python3 -m pytest tests/`)

Principle: a calculation engine (Swiss Ephemeris, sidereal Lahiri, Whole Sign houses) computes all
positions and dates; Claude only interprets them, citing the rulebook.
