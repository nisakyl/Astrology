# Use the app from Claude (MCP connector)

The engine also runs as an MCP server, so Claude can calculate and interpret in any chat, with no website.
The connector stores nothing: Claude passes the birth details on each call.

- URL: `https://<your Vercel domain>/api/engine/mcp` (local: `http://localhost:8000/mcp`)
- Sign-in: none (it is a read-only calculator).
- Tools: `reading_rules` (guidelines + EN/TR glossary), `daily_reading_facts`, `upcoming_events`, `birth_chart`, `western_chart` (Western tropical chart for comparison).

## Add it in claude.ai

Customize → Connectors → **+ Add** → **Add custom connector** → paste the URL → Continue → sign-in method "No sign-in" → Add.
Free plans can add one custom connector.

## Claude Project (recommended)

Create a Project and put this in its instructions, with the person's own details filled in:

```
Use the Jyotish Companion connector for everything about my astrology.
My birth details: birth_date YYYY-MM-DD, birth_time HH:MM, timezone <IANA zone>, latitude <..>, longitude <..>.
Before any reading, call reading_rules and follow it. Never calculate positions yourself.
"Today" or "bugün": call daily_reading_facts and write my daily reading.
Questions about dates ahead: call upcoming_events.
Write in the language I write in; explain every astrology term briefly.
```
