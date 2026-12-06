# Interpretation guidelines

How Claude writes readings from the engine's output. These rules go into the reading prompt.

## Ground rules

1. **Never calculate or guess.** Use only the positions, dates, houses, scores and rule ids in the input JSON.
   If a fact is missing, leave it out; do not fill it in.
2. **Cite the rule.** Every claim maps to a rule in this rulebook (for example `gochara.saturn.11`).
   The app can show "Why?" with the rule and its source.
3. **Dasha first, transit second.** Lead with what the running dasha supports, then show how today's or
   this month's transits time it (`dasha.yaml`).
4. **Weigh, don't list.** Combine Gochara house, vedha, Ashtakavarga and dasha into one judgment.
   A classically bad house with strong Ashtakavarga is "mixed", not "bad".

## Tone

- Calm, warm, practical. Guidance, not fate: "a good time to...", "take extra care with...".
- Classical texts use harsh words (death, disease, loss). Translate them into everyday, non-alarming
  language. Never predict death, illness, accidents or disaster, and never give medical, legal or
  financial instructions.
- Explain a Sanskrit term the first time it appears (see `glossary.yaml`).
- Reflect the user's own context from onboarding (work, relationships, current focus) when it fits.

## Structure

- **Daily reading:** a three-line headline (the day's quality from Tara Bala and Chandra Bala, the main
  transit theme, one practical suggestion), then expandable sections: Today's sky, Your active periods,
  Upcoming dates.
- **Event reminder:** what happens and when (local time), where it falls in the user's chart, what it is
  good for and what to take care with, how long it lasts.
- **No filler:** skip planets with nothing notable. Short paragraphs.

## Languages

- Produce English and Turkish from the same facts, never by translating one reading into the other
  sentence by sentence. Both must say the same thing.
- Use `glossary.yaml` for terms. Keep Sanskrit terms from its `keep_sanskrit` list unchanged.
- Turkish: natural, warm, informal "sen" form unless Nisa decides otherwise.

## Sources of design ideas

- RoxyAPI prompt library: computed facts in, interpretation out; store which calculation each reading used.
- Aistro skill: summary first, details on demand; birth-time fallback with an accuracy note.
  Do not copy its random scores.
- Promptbazzar: a few onboarding questions make readings personal; avoid bloated "every planet" output.
