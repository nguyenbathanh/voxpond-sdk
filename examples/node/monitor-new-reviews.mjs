// Prints reviews added since the last run, newest first, and remembers the
// review IDs it has seen in seen-reviews.json.
//
//   npm install voxpond
//   node monitor-new-reviews.mjs google ChIJb8Jg9pZYwokR-qHGtvSkLzs
//
// Run it on a schedule, for example with cron. A check without new reviews
// usually takes one request and one credit, because it stops at the first
// review it has already seen. The provider must support sort=recency.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Voxpond } from 'voxpond'

const [provider, id] = process.argv.slice(2)
if (!provider || !id) {
  console.error('Usage: node monitor-new-reviews.mjs <provider> <id>')
  process.exit(1)
}

const stateFile = 'seen-reviews.json'
const state = existsSync(stateFile)
  ? JSON.parse(readFileSync(stateFile, 'utf8'))
  : {}
const key = `${provider}:${id}`
const seen = new Set(state[key] ?? [])
const firstRun = seen.size === 0

const client = new Voxpond({ token: 'YOUR_API_TOKEN' })
const fresh = []
for await (const review of client.paginate(
  provider,
  'reviews',
  { id, sort: 'recency' },
  // On the first run, store the newest page only instead of every review.
  { maxPages: firstRun ? 1 : undefined }
)) {
  if (seen.has(review.id)) break
  fresh.push(review)
}

for (const review of fresh) {
  seen.add(review.id)
  if (!firstRun)
    console.log(`[${review.rating}] ${review.datetime}: ${review.text ?? ''}`)
}
if (firstRun) console.log(`Stored ${fresh.length} reviews as the starting point.`)
else console.log(`${fresh.length} new reviews.`)

state[key] = [...seen]
writeFileSync(stateFile, JSON.stringify(state, null, 2))
