"""Chart the monthly average rating and review count of a place or product.

    pip install voxpond pandas matplotlib
    python rating_trends.py google ChIJb8Jg9pZYwokR-qHGtvSkLzs --max-pages 20

Reads the newest reviews first (sort=recency), so a few pages cover recent
months. Shopee does not support that order. Each page is one request and one
credit.
"""

import argparse

import matplotlib.pyplot as plt
import pandas as pd

from voxpond import Voxpond

API_TOKEN = "YOUR_API_TOKEN"  # from https://voxpond.com/dashboard


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("provider", help="a provider that supports sort=recency, such as google, booking, agoda, lazada")
    parser.add_argument("id", help="ID or URL accepted by the provider")
    parser.add_argument("--max-pages", type=int, default=20)
    args = parser.parse_args()

    with Voxpond(API_TOKEN) as client:
        reviews = list(
            client.paginate(
                args.provider, "reviews", id=args.id, sort="recency", max_pages=args.max_pages
            )
        )

    frame = pd.DataFrame(reviews)
    # Ratings are strings in the API, such as "4" or "9.6".
    frame["rating"] = pd.to_numeric(frame["rating"], errors="coerce")
    frame["datetime"] = pd.to_datetime(frame["datetime"], errors="coerce", utc=True)
    frame = frame.dropna(subset=["rating", "datetime"])

    monthly = (
        frame.set_index("datetime")
        .resample("MS")["rating"]
        .agg(["mean", "count"])
        .rename(columns={"mean": "average", "count": "reviews"})
    )
    print(monthly.round(2).to_string())

    axis = monthly["average"].plot(marker="o", title="Average rating by month")
    axis.set_ylabel("Average rating")
    plt.tight_layout()
    plt.savefig("rating-trend.png")
    print("Saved rating-trend.png")


if __name__ == "__main__":
    main()
