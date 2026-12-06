"""MCP connector: lets Claude (claude.ai, Claude apps) use the engine directly.

The engine calculates; Claude interprets. Tools take the person's birth details on every call
(the connector stores nothing). Served at /mcp (and /api/engine/mcp on Vercel), stateless HTTP.
"""
from datetime import date, datetime, time, timezone as _tz

UTC = _tz.utc

from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings

from . import chart as chart_mod, facts, western

INSTRUCTIONS = """Jyotish Companion: exact Vedic astrology calculations (sidereal Lahiri, Whole Sign houses, Swiss Ephemeris).
How to use it:
1. Before writing any reading, call reading_rules once: it holds the interpretation guidelines, tone and glossary (English and Turkish). Follow them.
2. For "today" or a specific day, call daily_reading_facts. For dates ahead, call upcoming_events. For the natal chart and dasha periods, call birth_chart. If the person asks about their Western (tropical) Sun sign, Moon sign or rising, call western_chart and explain the 24 degree difference.
3. Never calculate or guess positions, houses, dates or periods yourself. Use only what the tools return, and say which rule a statement rests on when it helps.
4. The person is usually not an astrologer: explain in plain words, briefly define each term, answer in their language (Turkish if they write Turkish)."""

BIRTH_HELP = ("birth_date YYYY-MM-DD, birth_time HH:MM local clock time at birth, timezone as an IANA name "
              "(for example Europe/Istanbul), latitude and longitude of the birth place in decimal degrees (north and east positive).")

server = MCPServer(name="Jyotish Companion", instructions=INSTRUCTIONS, version="0.1.0")


def _chart(birth_date: str, birth_time: str, timezone_name: str, latitude: float, longitude: float):
    local = datetime.combine(date.fromisoformat(birth_date), time.fromisoformat(birth_time))
    return chart_mod.build(local, timezone_name, latitude, longitude)


def _when(on_date: str | None) -> datetime:
    if not on_date:
        return datetime.now(UTC)
    return datetime.combine(date.fromisoformat(on_date), time(12), tzinfo=UTC)


@server.tool(description="Interpretation guidelines, tone and EN/TR glossary for writing readings. Call once before interpreting.")
def reading_rules() -> dict:
    return {"guidelines": facts.guidelines(), "glossary": facts.glossary()}


@server.tool(description=f"Everything needed for a daily reading on one day (default today): chart summary, running dasha, transits with their classical rules, long periods (Sade Sati etc.), day quality (Tara Bala, Chandra Bala), events in the next 30 days and the year's high-importance events. {BIRTH_HELP} on_date: optional YYYY-MM-DD.")
def daily_reading_facts(birth_date: str, birth_time: str, timezone: str, latitude: float, longitude: float,
                        on_date: str | None = None) -> dict:
    c = _chart(birth_date, birth_time, timezone, latitude, longitude)
    return facts.build(c, _when(on_date))


@server.tool(description=f"Tracked events (retrograde stations, eclipses, new and full moons, sign changes) scored for this chart, with reminder-worthy importance. {BIRTH_HELP} days: how far ahead (1-730, default 90). min_importance: low, medium or high (default medium). start_date: optional YYYY-MM-DD.")
def upcoming_events(birth_date: str, birth_time: str, timezone: str, latitude: float, longitude: float,
                    days: int = 90, min_importance: str = "medium", start_date: str | None = None) -> list[dict]:
    c = _chart(birth_date, birth_time, timezone, latitude, longitude)
    days = max(1, min(int(days), 730))
    level = min_importance if min_importance in ("low", "medium", "high") else "medium"
    return facts.event_facts(c, _when(start_date), days=days, min_score=level)


@server.tool(description=f"The natal chart: Lagna, Moon sign, birth nakshatra, every planet's sign, house, nakshatra, retrograde and dignity, accuracy warnings, and all Vimshottari mahadasha periods with dates. {BIRTH_HELP}")
def birth_chart(birth_date: str, birth_time: str, timezone: str, latitude: float, longitude: float) -> dict:
    c = _chart(birth_date, birth_time, timezone, latitude, longitude)
    return {
        "system": "Vedic, sidereal Lahiri, Whole Sign houses",
        "chart": facts.chart_summary(c),
        "mahadashas": [{"lord": d.lord, "start": d.start.date().isoformat(), "end": d.end.date().isoformat()} for d in c.dashas],
        "running_dasha_now": facts.running_dasha(c, datetime.now(UTC)),
    }


@server.tool(description=f"The Western (tropical) chart for comparison: Sun, Moon and rising sign (big three), every planet's tropical sign, degree, Placidus house and the Vedic sign it falls in, plus elements. {BIRTH_HELP}")
def western_chart(birth_date: str, birth_time: str, timezone: str, latitude: float, longitude: float) -> dict:
    local = datetime.combine(date.fromisoformat(birth_date), time.fromisoformat(birth_time))
    return western.build(local, timezone, latitude, longitude)


def http_app():
    """Stateless streamable-HTTP app (works on serverless). Host checks are off: this is a public, read-only calculator."""
    return server.streamable_http_app(
        streamable_http_path="/",
        stateless_http=True,
        json_response=True,
        transport_security=TransportSecuritySettings(enable_dns_rebinding_protection=False),
    )
