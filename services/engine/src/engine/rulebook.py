"""Load the rulebook YAML files."""
from functools import lru_cache
from pathlib import Path

import yaml

RULEBOOK_DIR = Path(__file__).resolve().parents[4] / "rulebook"


@lru_cache(maxsize=None)
def load(name: str) -> dict:
    """Load rulebook/<name>.yaml, e.g. load("dasha")."""
    with open(RULEBOOK_DIR / f"{name}.yaml", encoding="utf-8") as f:
        return yaml.safe_load(f)
