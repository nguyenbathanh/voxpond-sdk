# Examples

Create an API token in the [Voxpond dashboard](https://voxpond.com/dashboard), then replace `YOUR_API_TOKEN` in the example you run.

Each successful request uses one credit, and the API allows 1 request per second per platform.

## Quickstart

[`quickstart/`](quickstart) reads the first page of Google Maps reviews of a place in 10 languages: cURL, JavaScript, Python, PHP, Java, C#, Go, Ruby, Kotlin, and Swift. Replace `YOUR_API_TOKEN` in the file.

## Python

- [`python/export_reviews_csv.py`](python/export_reviews_csv.py): export every review of a place, product, or property to a CSV file that opens in Excel or Google Sheets.
- [`python/rating_trends.py`](python/rating_trends.py): chart the monthly average rating and review count with pandas.

## Node.js

- [`node/monitor-new-reviews.mjs`](node/monitor-new-reviews.mjs): print reviews added since the last run. Run it on a schedule.
