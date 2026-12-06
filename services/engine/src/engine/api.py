"""FastAPI endpoints used by the web app. Run: uvicorn engine.api:app --reload"""
from dataclasses import asdict
from datetime import datetime, timezone

from fastapi import FastAPI
from pydantic import BaseModel

from . import chart as chart_mod, events, facts, gochara

app = FastAPI(title="Jyotish engine", version="0.1.0")


class Birth(BaseModel):
    local_time: datetime          # naive local birth time, e.g. 2003-01-30T22:00
    tz: str                       # IANA zone, e.g. Europe/Istanbul
    latitude: float
    longitude: float


def _chart(b: Birth):
    return chart_mod.build(b.local_time.replace(tzinfo=None), b.tz, b.latitude, b.longitude)


@app.post("/chart")
def chart(b: Birth):
    return asdict(_chart(b))


@app.post("/transits")
def transits(b: Birth, when: datetime | None = None):
    return asdict(gochara.transits(_chart(b), when or datetime.now(timezone.utc)))


@app.post("/calendar")
def calendar(b: Birth, days: int = 365):
    return [asdict(e) for e in events.calendar(_chart(b), datetime.now(timezone.utc), days)]


@app.post("/facts")
def reading_facts(b: Birth, when: datetime | None = None):
    """Everything the reading prompt may use, plus the interpretation guidelines and glossary."""
    now = when or datetime.now(timezone.utc)
    return {"facts": facts.build(_chart(b), now), "guidelines": facts.guidelines(), "glossary": facts.glossary()}
