"""Entry point for hosting (Vercel service `engine`): exposes the FastAPI app from src/engine."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from engine.api import app  # noqa: E402

__all__ = ["app"]
