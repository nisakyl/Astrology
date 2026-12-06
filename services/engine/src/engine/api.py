"""FastAPI endpoints used by the web app. Run: uvicorn engine.api:app --reload"""
from contextlib import asynccontextmanager
from dataclasses import asdict
from datetime import datetime, timezone

from fastapi import APIRouter, FastAPI
from starlette.routing import Route
from pydantic import BaseModel

from . import chart as chart_mod, events, facts, gochara, mcp_server

mcp_app = mcp_server.http_app()


@asynccontextmanager
async def lifespan(_: FastAPI):
    async with mcp_server.server.session_manager.run():   # the MCP connector needs its task group
        yield


app = FastAPI(title="Jyotish engine", version="0.1.0", lifespan=lifespan)
routes = APIRouter()


class Birth(BaseModel):
    local_time: datetime          # naive local birth time, e.g. 2003-01-30T22:00
    tz: str                       # IANA zone, e.g. Europe/Istanbul
    latitude: float
    longitude: float


def _chart(b: Birth):
    return chart_mod.build(b.local_time.replace(tzinfo=None), b.tz, b.latitude, b.longitude)


@routes.post("/chart")
def chart(b: Birth):
    return asdict(_chart(b))


@routes.post("/transits")
def transits(b: Birth, when: datetime | None = None):
    return asdict(gochara.transits(_chart(b), when or datetime.now(timezone.utc)))


@routes.post("/calendar")
def calendar(b: Birth, days: int = 365):
    return [asdict(e) for e in events.calendar(_chart(b), datetime.now(timezone.utc), days)]


@routes.post("/facts")
def reading_facts(b: Birth, when: datetime | None = None):
    """Everything the reading prompt may use, plus the interpretation guidelines and glossary."""
    now = when or datetime.now(timezone.utc)
    return {"facts": facts.build(_chart(b), now), "guidelines": facts.guidelines(), "glossary": facts.glossary()}


# Locally the web app calls /chart etc.; on Vercel the engine is served under /api/engine/*.
app.include_router(routes)
app.include_router(routes, prefix="/api/engine")

# MCP connector for Claude: <site>/api/engine/mcp (Vercel) or http://localhost:8000/mcp (local).
# Exact routes (no mount) so clients are not redirected to a trailing-slash URL.
_mcp_handler = mcp_app.routes[0].endpoint
for _path in ("/mcp", "/mcp/", "/api/engine/mcp", "/api/engine/mcp/"):
    app.router.routes.append(Route(_path, endpoint=_mcp_handler, methods=["GET", "POST", "DELETE"]))
