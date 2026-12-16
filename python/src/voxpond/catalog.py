"""Endpoint catalog generated from the Voxpond OpenAPI document."""

from __future__ import annotations

import json
from importlib.resources import files
from typing import Any

OPERATIONS: list[dict[str, Any]] = json.loads(
    files("voxpond").joinpath("operations.json").read_text("utf-8")
)

PROVIDERS: list[str] = list(dict.fromkeys(op["provider"] for op in OPERATIONS))


def find_operation(provider: str, resource: str) -> dict[str, Any] | None:
    """Return the operation for a provider and resource, or None."""
    for operation in OPERATIONS:
        if operation["provider"] == provider and operation["resource"] == resource:
            return operation
    return None
