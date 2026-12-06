# Readings (step 4)

Turns the engine's facts into plain-language readings with the Claude API, in English and Turkish,
following `rulebook/interpretation_guidelines.md`.

## How it works (first version)

1. `POST /facts` on the engine (`services/engine/src/engine/facts.py`) returns everything a reading may use:
   chart summary, running dasha, transits with their classical rule and rule id, long periods (Sade Sati etc.),
   day quality (Tara Bala, Chandra Bala), upcoming events. Plus the guidelines and glossary.
2. `apps/web/app/api/reading/route.ts` sends those facts to Claude (structured JSON output,
   schema in `apps/web/lib/reading-schema.ts`). Claude never calculates; it only explains the facts it is given.
3. The Today page shows the daily reading; every event has a "What does this mean for me?" button (kind `event`).

Readings are cached in memory per person, day, language and kind. A database cache comes with accounts.

## Running it

- Set `ANTHROPIC_API_KEY` for the web server (locally: `ant auth login`, or export the key).
- Model: `READING_MODEL`, default `claude-haiku-5-5`. With Opus or Sonnet, server-side refusal fallbacks are on (`server-side-fallback-2026-07-01`); Haiku 5.5 does not support them.
- Without a key the page says readings need a key. For a local preview, `READING_DEMO_DIR` can point to a folder
  with `daily-en.json`, `daily-tr.json`, `event-en.json`, `event-tr.json`; those are shown labelled as samples.

## Next

- Reminders (email or push) using the same event readings.
- Store each reading with the prompt version, for later evaluation.
