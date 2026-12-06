"""Load the rulebook YAML files."""
from functools import lru_cache
from pathlib import Path

import os

import yaml

_HERE = Path(__file__).resolve()
# Repo checkout: <repo>/rulebook. Deployed engine (Vercel): copied next to the service as services/engine/rulebook.
_CANDIDATES = [Path(os.environ["RULEBOOK_DIR"])] if os.environ.get("RULEBOOK_DIR") else []
_CANDIDATES += [_HERE.parents[4] / "rulebook", _HERE.parents[2] / "rulebook"]
RULEBOOK_DIR = next((p for p in _CANDIDATES if (p / "basics.yaml").exists()), _CANDIDATES[0])


@lru_cache(maxsize=None)
def load(name: str) -> dict:
    """Load rulebook/<name>.yaml, e.g. load("dasha")."""
    with open(RULEBOOK_DIR / f"{name}.yaml", encoding="utf-8") as f:
        return yaml.safe_load(f)
