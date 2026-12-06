# Web app (step 3)

Next.js site. Planned pages:

- **Sign-up and profile:** name, birth date, exact birth time, birth place (resolved to coordinates and time zone), language (English or Turkish), a few questions about current life focus.
- **Today:** three-line headline, then Today's sky, Your active periods, Upcoming dates.
- **Calendar:** stations, eclipses, Amavasya and Purnima, sign changes and long periods, each with a short explanation.
- **Chart:** birth chart (North or South Indian style), dashas.
- **How we calculate:** ayanamsa, house system and sources.

## Run locally

```
# 1. engine (from services/engine)
pip install -e ".[dev]" uvicorn
uvicorn engine.api:app --app-dir src --port 8000

# 2. website (from apps/web)
npm install
npm run dev        # http://localhost:3000, uses ENGINE_URL (default http://127.0.0.1:8000)
```

Profiles are stored in the browser for now (`localStorage`); accounts with Supabase come before going public.
Birth places are looked up with the free Open-Meteo geocoding API, which also returns the time zone.
