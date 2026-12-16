# voxpond

Python client for the [Voxpond API](https://voxpond.com/docs): public reviews, comments, posts, details, and prices from Google Maps, Google Play, Trustpilot, Booking.com, Expedia, Agoda, Airbnb, TripAdvisor, G2, Shopee, Lazada, TikTok, Instagram, Threads, and Facebook as JSON.

- One method per endpoint, such as `client.shopee.reviews(...)`.
- `paginate()` follows `page` or `cursor` pages for you.
- Waits for `Retry-After` on `429` and retries `5xx` responses with increasing delays.
- Python 3.10 or later. One dependency: `httpx`.

## Install

```bash
pip install voxpond
```

Create an API token in the [Voxpond dashboard](https://voxpond.com/dashboard) and pass it to `Voxpond(token)`.

## Read one page

```python
from voxpond import Voxpond

client = Voxpond("YOUR_API_TOKEN")

page = client.google.reviews(id="ChIJb8Jg9pZYwokR-qHGtvSkLzs", sort="recency")
for review in page["reviews"]:
    print(review["rating"], review["text"])

next_page = client.google.reviews(id="ChIJb8Jg9pZYwokR-qHGtvSkLzs", cursor=page["nextCursor"])
```

Every platform is an attribute with one method per endpoint: `client.shopee.price(...)`, `client.lazada.reviews(...)`, `client.google_play.details(...)`, `client.tiktok.comments(...)`, `client.facebook.posts(...)`, and so on. Each call is one request and returns one native page as a dict. Parameters set to `None` are left out, and unknown parameter names raise `TypeError` before a request is sent.

## Read every page

```python
for review in client.paginate(
    "booking",
    "reviews",
    id="https://www.booking.com/hotel/vn/st-josephs-cathedra-homestay-ngo-huyen.html",
    sort="recency",
    max_pages=5,
):
    print(review["id"], review["rating"])
```

`paginate()` waits 1 second between pages. Each page is one request and one credit, so stop early with `break` or `max_pages`. Items already yielded in the same run are skipped by `id`.

## Errors

Failed requests raise `VoxpondError` with `status`, `type` (such as `InvalidRequest`, `NotFound`, or `RateLimitExceeded`), `message`, and `details` for invalid parameters:

```python
from voxpond import VoxpondError

try:
    client.lazada.reviews(id="not-a-product")
except VoxpondError as error:
    print(error.type, error.details)
```

`429` responses are retried after `Retry-After`, and `5xx` responses after 2 and then 4 seconds, up to `max_retries` (default 2). A request without any response raises `type="ConnectionError"` and is not retried, because the API may have answered it and used a credit.

## Options

```python
Voxpond(
    "vp_...",          # required
    timeout=65.0,      # keep above the 30 second API deadline
    max_retries=2,
)
```

Use the client as a context manager, `with Voxpond("YOUR_API_TOKEN") as client:`, to close its connections when done.

## Links

- [API docs](https://voxpond.com/docs) and [OpenAPI document](https://voxpond.com/openapi.json)
- [Pricing](https://voxpond.com/pricing)
- [Source](https://github.com/nguyenbathanh/voxpond-sdk/tree/main/python)

MIT license.
