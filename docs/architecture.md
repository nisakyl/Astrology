# Architecture

```
            ┌──────────────┐   birth data, profile   ┌──────────────────┐
  User ───▶ │  apps/web    │ ──────────────────────▶ │  Supabase        │
            │  Next.js     │ ◀────── readings ────── │  (auth, DB)      │
            └──────┬───────┘                         └────────▲─────────┘
                   │ chart / events API                       │ events, readings
            ┌──────▼──────────────┐   facts JSON   ┌──────────┴─────────┐
            │  services/engine    │ ─────────────▶ │  services/readings │
            │  Python + Swiss Eph │                │  Claude API, EN+TR │
            │  reads rulebook/    │                │  reads rulebook/   │
            └─────────────────────┘                └────────────────────┘
```

| Part | Folder | Job | Step |
| --- | --- | --- | --- |
| Rulebook | `rulebook/` | Every rule with its source | 1 (done) |
| Engine | `services/engine/` | Birth chart, dashas, transits, event calendar, scores | 2 |
| Website | `apps/web/` | Sign-up and profile, Today page, calendar, chart | 3 |
| Readings | `services/readings/` | Daily readings and reminders via Claude, English and Turkish | 4 |

## Principles

- The engine computes every position and date; Claude only interprets, citing rule ids.
- All times stored in UTC, shown in the user's time zone.
- Each saved reading records the engine version and inputs it was built from.
- Swiss Ephemeris runs under AGPL while the app is personal; decide on the Professional License before going public.

## Planned stack

- Web: Next.js (TypeScript) on Vercel
- Data and auth: Supabase (Postgres)
- Engine: Python, FastAPI, pyswisseph
- Readings: Claude API, scheduled daily job; email reminders first
