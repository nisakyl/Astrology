"""The MCP connector answers over HTTP and its tools return engine facts."""
from fastapi.testclient import TestClient

from engine.api import app

INIT = {"jsonrpc": "2.0", "id": 1, "method": "initialize",
        "params": {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": "test", "version": "1"}}}
HEADERS = {"accept": "application/json, text/event-stream"}
BIRTH = {"birth_date": "2000-01-01", "birth_time": "12:00", "timezone": "UTC", "latitude": 51.5, "longitude": 0.0}


def _rpc(client, path, method, params, id_=2):
    return client.post(path, json={"jsonrpc": "2.0", "id": id_, "method": method, "params": params}, headers=HEADERS).json()


def test_mcp_connector_tools():
    with TestClient(app) as client:
        for path in ("/mcp", "/api/engine/mcp"):
            r = client.post(path, json=INIT, headers=HEADERS)
            assert r.status_code == 200 and "Jyotish" in r.text
        names = {t["name"] for t in _rpc(client, "/mcp", "tools/list", {})["result"]["tools"]}
        assert names == {"reading_rules", "daily_reading_facts", "upcoming_events", "birth_chart", "western_chart"}
        res = _rpc(client, "/mcp", "tools/call", {"name": "birth_chart", "arguments": BIRTH})["result"]
        assert not res.get("isError") and "mahadashas" in res["content"][0]["text"]
        res = _rpc(client, "/mcp", "tools/call", {"name": "daily_reading_facts", "arguments": {**BIRTH, "on_date": "2027-01-15"}})["result"]
        assert not res.get("isError") and '"date_utc": "2027-01-15"' in res["content"][0]["text"]
        res = _rpc(client, "/mcp", "tools/call", {"name": "western_chart", "arguments": BIRTH})["result"]
        assert not res.get("isError") and "big_three" in res["content"][0]["text"]
