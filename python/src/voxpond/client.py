"""Client for the Voxpond API."""

from __future__ import annotations

import time
from functools import partial
from typing import Any, Iterator

import httpx

from .catalog import OPERATIONS, PROVIDERS, find_operation
from .errors import VoxpondError

VERSION = "0.1.0"
DEFAULT_BASE_URL = "https://voxpond.com"


def _retry_delay(error: VoxpondError, attempt: int) -> float | None:
    """429 waits for Retry-After. 5xx waits 2 s, then 4 s. Others are final."""
    if error.status == 429:
        return error.retry_after if error.retry_after is not None else 1.0
    if error.status >= 500:
        return 2.0 * 2**attempt
    return None


class _ProviderClient:
    """Methods of one provider, such as ``client.shopee.reviews(id=...)``."""

    def __init__(self, client: Voxpond, provider: str) -> None:
        self.provider = provider
        for operation in OPERATIONS:
            if operation["provider"] == provider:
                resource = operation["resource"]
                setattr(self, resource, partial(client.get, provider, resource))

    def __repr__(self) -> str:
        return f"<voxpond provider {self.provider!r}>"


class Voxpond:
    """Client for the Voxpond API.

    Provider methods such as ``client.shopee.reviews(id=...)`` return one
    native page per call as a dict; ``paginate()`` follows the pages for you.
    Each successful request uses one credit.
    """

    def __init__(
        self,
        token: str,
        *,
        base_url: str = DEFAULT_BASE_URL,
        timeout: float = 65.0,
        max_retries: int = 2,
        http_client: httpx.Client | None = None,
    ) -> None:
        token = token.strip() if isinstance(token, str) else ""
        if not token:
            raise ValueError(
                "Pass your API token, for example Voxpond(\"vp_...\"). "
                "Create one at https://voxpond.com/dashboard."
            )
        # Each request has a 30 second deadline on the API, so keep the
        # timeout above 30 s. A custom http_client needs its own base_url and
        # timeout.
        self._http = http_client or httpx.Client(base_url=base_url, timeout=timeout)
        self._headers = {
            "Accept": "application/json",
            "Authorization": f"Bearer {token}",
            "User-Agent": f"voxpond-python/{VERSION}",
        }
        self._max_retries = max_retries
        for provider in PROVIDERS:
            setattr(self, provider.replace("-", "_"), _ProviderClient(self, provider))

    def get(self, provider: str, resource: str, **params: Any) -> dict[str, Any]:
        """Send one request to /api/<resource>/<provider>.

        Parameters set to None are left out. Unknown parameter names raise
        TypeError before any request is sent.
        """
        operation = find_operation(provider, resource)
        if operation is None:
            raise ValueError(f"{provider} has no {resource} endpoint.")
        accepted = {param["name"] for param in operation["params"]}
        unknown = sorted(set(params) - accepted)
        if unknown:
            raise TypeError(
                f"{provider} {resource} does not accept {', '.join(unknown)}. "
                f"Accepted: {', '.join(sorted(accepted))}."
            )
        query = {name: value for name, value in params.items() if value is not None}

        attempt = 0
        while True:
            try:
                response = self._http.get(
                    operation["path"], params=query, headers=self._headers
                )
            except httpx.HTTPError as error:
                # Not retried: the API may have answered and used a credit.
                raise VoxpondError(
                    0, "ConnectionError", f"No response: {error}"
                ) from error
            if response.is_success:
                return response.json()
            api_error = VoxpondError.from_response(response)
            delay = _retry_delay(api_error, attempt)
            if delay is None or attempt >= self._max_retries:
                raise api_error
            time.sleep(delay)
            attempt += 1

    def paginate(
        self,
        provider: str,
        resource: str,
        *,
        max_pages: int | None = None,
        delay: float = 1.0,
        **params: Any,
    ) -> Iterator[dict[str, Any]]:
        """Yield every review, comment, or post across pages.

        Starts from the ``page`` or ``cursor`` in params. Each page is one
        request and one credit, so stop early with ``break`` or ``max_pages``
        when you have enough. Items already seen in this run are skipped, by
        id. ``delay`` is the wait between pages in seconds; the API allows 1
        request per second per provider.
        """
        operation = find_operation(provider, resource)
        if operation is None or operation["listKey"] is None:
            raise ValueError(f"{provider} {resource} is not a list endpoint.")
        seen: set[str] = set()
        query: dict[str, Any] | None = dict(params)
        pages = 0
        while query is not None:
            data = self.get(provider, resource, **query)
            pages += 1
            for item in data.get(operation["listKey"]) or []:
                item_id = item.get("id")
                if isinstance(item_id, str):
                    if item_id in seen:
                        continue
                    seen.add(item_id)
                yield item
            query = self._next_query(operation["paging"], query, data)
            if max_pages is not None and pages >= max_pages:
                return
            if query is not None:
                time.sleep(delay)

    @staticmethod
    def _next_query(
        paging: str, query: dict[str, Any], data: dict[str, Any]
    ) -> dict[str, Any] | None:
        if paging == "page":
            return {**query, "page": int(query.get("page") or 1) + 1} if data.get("hasMore") else None
        if paging == "cursor":
            cursor = data.get("nextCursor")
            return {**query, "cursor": cursor} if cursor else None
        return None

    def close(self) -> None:
        self._http.close()

    def __enter__(self) -> Voxpond:
        return self

    def __exit__(self, *exc_info: object) -> None:
        self.close()
