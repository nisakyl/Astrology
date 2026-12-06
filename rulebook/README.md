# Rulebook

The rulebook is the single source of truth for every astrological rule the app applies.
The engine reads it to calculate and score events. The reading prompt quotes it so that Claude
interprets only what the engine computed, and every statement can be traced back to a source.

## System

- Vedic (Jyotish), sidereal zodiac, Lahiri ayanamsa
- Whole Sign houses, counted from the Lagna and from the natal Moon (Chandra Lagna)
- Readings in English and Turkish

## Files

| File | What it holds |
| --- | --- |
| `config.yaml` | System settings: zodiac, ayanamsa, houses, nodes, orbs |
| `sources.yaml` | Every source, with an id that rules cite |
| `basics.yaml` | Signs, planets, nakshatras, lords, exaltation, Vedic aspects |
| `dasha.yaml` | Vimshottari dasha order, years and calculation |
| `gochara.yaml` | Transits from the natal Moon: favourable houses, vedha, timing, classical results |
| `periods.yaml` | Long periods: Sade Sati, Ashtama and Kantaka Shani, double transit, Ashtakavarga |
| `events.yaml` | Tracked events (stations, eclipses, Amavasya, Purnima, ingresses), how they are scored and when reminders fire |
| `daily.yaml` | Tara Bala and Chandra Bala for the quality of each day |
| `glossary.yaml` | English and Turkish terms |
| `interpretation_guidelines.md` | How readings are written: tone, structure, citations, languages |

## How a rule is cited

Every rule carries `source` (one or more ids from `sources.yaml`, with chapter or page) and `status`:

- `verified`: checked against the cited text.
- `secondary`: taken from a reputable modern explanation; the classical passage still has to be located.
- `to_verify`: widely used, but must be checked against the source before the engine relies on it.
- `app_setting`: a product choice, not a classical rule (for example reminder lead times or orbs).

Where sources disagree, the rule lists the alternatives and states which one the app uses.

## Source tiers

1. Classical texts decide the rules (BPHS, Phaladeepika, Brihat Samhita, Uttara Kalamrita, Saravali, Muhurta texts).
2. Recognised modern teachers explain and test them (K.N. Rao, P.V.R. Narasimha Rao, B.V. Raman, Komilla Sutton, M. Ramakrishna Bhat).
3. Software verifies every number (Jagannatha Hora, Drik Panchang, Swiss Ephemeris).

Run `python3 -m pytest tests/` to check the rulebook is internally consistent.
