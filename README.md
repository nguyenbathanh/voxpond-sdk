# Voxpond API clients, MCP server, and examples

[Voxpond](https://voxpond.com) returns public reviews, comments, posts, details, and prices from 15 platforms as JSON, with one API token. This repository holds the official clients and tools:

| Package | Install | What it is |
| --- | --- | --- |
| [`voxpond`](packages/js) ([npm](https://www.npmjs.com/package/voxpond)) | `npm install voxpond` | TypeScript and JavaScript client |
| [`voxpond`](python) ([PyPI](https://pypi.org/project/voxpond/)) | `pip install voxpond` | Python client |
| [`voxpond-mcp`](packages/mcp) ([npm](https://www.npmjs.com/package/voxpond-mcp)) | `npx -y voxpond-mcp` | MCP server for Claude, Cursor, VS Code, and other MCP clients |
| [Postman collection](postman) | Import the JSON file | Every endpoint, ready to send |
| [Examples](examples) | Copy and run | Quickstarts in 10 languages, CSV export, review monitoring |

## Supported platforms

| Platform | Endpoints |
| --- | --- |
| Google Maps | reviews, details |
| Google Play | reviews, details |
| Trustpilot | reviews, details |
| Booking.com | reviews, details |
| Expedia | reviews, details |
| Agoda | reviews, details |
| Airbnb | reviews |
| TripAdvisor | reviews, details |
| G2 | reviews, details |
| Shopee Vietnam | reviews, details, price |
| Lazada Vietnam | reviews, details, price |
| TikTok | comments, details |
| Instagram | posts, comments, details |
| Threads | comments, details |
| Facebook | posts, comments, details, reels |

Each endpoint is `GET https://voxpond.com/api/<resource>/<provider>?id=...` and returns one native page of the platform. Pages follow `page` and `hasMore`, or `cursor` and `nextCursor`. See the [API docs](https://voxpond.com/docs) and the [OpenAPI document](openapi/openapi.json).

## Quickstart

Create an API token in the [Voxpond dashboard](https://voxpond.com/dashboard), then:

```bash
curl -H 'Authorization: Bearer YOUR_API_TOKEN' 'https://voxpond.com/api/reviews/google?id=ChIJb8Jg9pZYwokR-qHGtvSkLzs'
```

TypeScript:

```ts
import { Voxpond } from 'voxpond'

const client = new Voxpond({ token: 'YOUR_API_TOKEN' })
const page = await client.shopee.reviews({ id: 'https://shopee.vn/product/1397276155/26268454916' })
console.log(page.reviews.length, page.hasMore)
```

Python:

```python
from voxpond import Voxpond

client = Voxpond("YOUR_API_TOKEN")
for review in client.paginate("google", "reviews", id="ChIJb8Jg9pZYwokR-qHGtvSkLzs", max_pages=3):
    print(review["rating"], review["text"])
```

## Limits and credits

- 1 request per second per platform for each account. A `429` response carries `Retry-After` in seconds; the clients wait for it.
- Each request has a 30 second deadline. The clients default to a 65 second timeout.
- Each successful request uses one credit, including an empty page. Failed requests use none.

## Repository layout

- `openapi/openapi.json`: the API description, copied from the Voxpond API.
- `scripts/generate.mjs`: regenerates the client types, endpoint catalogs, and Postman collection from it (`npm run generate`).
- `packages/js`, `packages/mcp`, `python`: the packages.
- `examples`: runnable examples.

## License

[MIT](LICENSE)
