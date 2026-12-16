# voxpond

TypeScript and JavaScript client for the [Voxpond API](https://voxpond.com/docs): public reviews, comments, posts, details, and prices from Google Maps, Google Play, Trustpilot, Booking.com, Expedia, Agoda, Airbnb, TripAdvisor, G2, Shopee, Lazada, TikTok, Instagram, Threads, and Facebook as JSON.

- Typed parameters and responses for every endpoint.
- `paginate()` follows `page` or `cursor` pages for you.
- Waits for `Retry-After` on `429` and retries `5xx` responses with increasing delays.
- No dependencies. Node.js 20 or later.

## Install

```bash
npm install voxpond
```

Create an API token in the [Voxpond dashboard](https://voxpond.com/dashboard) and pass it as `token`. Keep it in server-side code only.

## Read one page

```ts
import { Voxpond } from 'voxpond'

const client = new Voxpond({ token: 'YOUR_API_TOKEN' })

const page = await client.google.reviews({ id: 'ChIJb8Jg9pZYwokR-qHGtvSkLzs', sort: 'recency' })
for (const review of page.reviews) console.log(review.rating, review.text)

const next = await client.google.reviews({ id: 'ChIJb8Jg9pZYwokR-qHGtvSkLzs', cursor: page.nextCursor ?? undefined })
```

Every platform has a property named after it: `client.shopee`, `client.lazada`, `client.googlePlay`, `client.booking`, `client.tiktok`, `client.facebook`, and so on. Each has one method per endpoint, such as `reviews`, `details`, `comments`, `posts`, `price`, or `reels`. Each call is one request and returns one native page of the platform.

```ts
const price = await client.shopee.price({ id: 'https://shopee.vn/product/1397276155/26268454916' })
const details = await client.agoda.details({ id: '410473', travelerType: 'couples' })
const comments = await client.tiktok.comments({ id: 'https://www.tiktok.com/@tinathaothidaily/video/7713222498032160021' })
```

## Read every page

`paginate()` yields reviews, comments, or posts one by one and requests the next page when needed, 1 second apart:

```ts
for await (const review of client.paginate('booking', 'reviews', { id: 'https://www.booking.com/hotel/vn/st-josephs-cathedra-homestay-ngo-huyen.html', sort: 'recency' }, { maxPages: 5 })) {
  console.log(review.id, review.rating)
}
```

Each page is one request and one credit. Stop early with `break` or `maxPages`. Items already yielded in the same run are skipped by `id`.

## Errors

Failed requests throw `VoxpondError` with `status`, `type` (such as `InvalidRequest`, `NotFound`, or `RateLimitExceeded`), `message`, and `details` for invalid parameters:

```ts
import { VoxpondError } from 'voxpond'

try {
  await client.lazada.reviews({ id: 'not-a-product' })
} catch (error) {
  if (error instanceof VoxpondError) console.log(error.type, error.details)
}
```

`429` responses are retried after `Retry-After`, and `5xx` responses after 2 and then 4 seconds, up to `maxRetries` (default 2). A request without any response throws `type: 'ConnectionError'` and is not retried, because the API may have answered it and used a credit.

## Options

```ts
new Voxpond({
  token: 'vp_...',        // required
  timeoutMs: 65_000,      // keep above the 30 second API deadline
  maxRetries: 2,
  fetch: customFetch
})
```

Pass `{ signal }` as the last argument of any method to cancel it.

## Links

- [API docs](https://voxpond.com/docs) and [OpenAPI document](https://voxpond.com/openapi.json)
- [Pricing](https://voxpond.com/pricing)
- [Source](https://github.com/nguyenbathanh/voxpond-sdk/tree/main/packages/js)

MIT license.
