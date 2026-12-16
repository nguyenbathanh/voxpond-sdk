"""Export every review of a Google Maps place, or any review source, to CSV.

    pip install voxpond
    python export_reviews_csv.py google ChIJb8Jg9pZYwokR-qHGtvSkLzs reviews.csv

Each page is one request and one credit. Pass --max-pages to cap usage.
"""

import argparse
import csv
import json

from voxpond import Voxpond

API_TOKEN = "YOUR_API_TOKEN"  # from https://voxpond.com/dashboard
COLUMNS = ["id", "rating", "datetime", "language", "reviewer", "text"]


def cell(value):
    # Nested values, such as a reviewer object or a reply, stay readable as JSON.
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return value


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("provider", help="for example google, shopee, booking, agoda")
    parser.add_argument("id", help="ID or URL accepted by the provider")
    parser.add_argument("output", help="CSV file to write")
    parser.add_argument("--max-pages", type=int, default=None)
    args = parser.parse_args()

    with Voxpond(API_TOKEN) as client:
        reviews = list(
            client.paginate(args.provider, "reviews", id=args.id, max_pages=args.max_pages)
        )

    # Common columns first, then any provider-specific fields.
    extra = sorted({key for review in reviews for key in review} - set(COLUMNS))
    # utf-8-sig lets Excel show Vietnamese and other non-Latin text correctly.
    with open(args.output, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=COLUMNS + extra, extrasaction="ignore")
        writer.writeheader()
        for review in reviews:
            writer.writerow({key: cell(review.get(key)) for key in COLUMNS + extra})
    print(f"Saved {len(reviews)} reviews to {args.output}")


if __name__ == "__main__":
    main()
