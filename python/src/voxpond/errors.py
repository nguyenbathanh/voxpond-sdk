"""Errors raised by the Voxpond client."""

from __future__ import annotations

from typing import Any

import httpx


class VoxpondError(Exception):
    """An API error, such as InvalidRequest, NotFound, or RateLimitExceeded,
    or a ConnectionError when no response arrived.

    Failed requests use no credits, but a request whose response was lost may
    have used one.
    """

    def __init__(
        self,
        status: int,
        type: str,
        message: str,
        details: dict[str, list[str]] | None = None,
        retry_after: float | None = None,
    ) -> None:
        super().__init__(f"{type} (HTTP {status}): {message}")
        self.status = status
        self.type = type
        self.message = message
        self.details = details
        # Seconds to wait before retrying, from the Retry-After header.
        self.retry_after = retry_after

    @classmethod
    def from_response(cls, response: httpx.Response) -> VoxpondError:
        error: dict[str, Any] = {}
        try:
            body = response.json()
            if isinstance(body, dict) and isinstance(body.get("error"), dict):
                error = body["error"]
        except ValueError:
            pass  # Not a Voxpond error body, for example from a proxy.

        retry_after = None
        header = response.headers.get("Retry-After")
        if header is not None:
            try:
                retry_after = max(float(header), 0.0)
            except ValueError:
                pass

        details = error.get("details")
        return cls(
            status=response.status_code,
            type=error.get("type") if isinstance(error.get("type"), str) else "HttpError",
            message=(
                error["message"]
                if isinstance(error.get("message"), str)
                else f"HTTP {response.status_code}: {response.text[:200]}"
            ),
            details=details if isinstance(details, dict) else None,
            retry_after=retry_after,
        )
