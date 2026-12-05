"""Guest-booking shortlist: active podcasts that likely interview guests AND list a public
show or business inbox. Writes guest-shortlist.csv for human review before any pitching.

    APIFY_TOKEN=... python guest_booking_shortlist.py

Cost: every returned row has an inbox, so $0.040 per row. At most 10 rows here
(about $0.40). max_total_charge_usd caps it anyway. This script never sends email.
"""

import csv
import os
import sys
from decimal import Decimal

from apify_client import ApifyClient

token = os.environ.get("APIFY_TOKEN")
if not token:
    sys.exit("Set the APIFY_TOKEN environment variable (Apify Console -> Settings -> API & Integrations).")

client = ApifyClient(token)

run_input = {
    "searchKeywords": ["entrepreneurship", "startup podcast"],
    "maxPodcastsPerKeyword": 5,
    "onlyGuestInterviews": True,  # heuristic based on recent episode titles and guest tags
    "onlyWithEmail": True,
    "onlyActive": True,
    "activeWithinDays": 90,
}

run = client.actor("isissa01/podcast-contacts").call(
    run_input=run_input,
    max_total_charge_usd=Decimal("0.5"),
)
if run is None:
    sys.exit("The run did not start.")
print(f"Run {run.id} finished with status {run.status}")

podcasts = list(client.dataset(run.default_dataset_id).iterate_items())

# A network may use one inbox for several shows: keep one row per inbox so nobody is pitched twice.
by_email = {}
for p in podcasts:
    by_email.setdefault(p["email"], {**p, "shows": []})["shows"].append(p["title"])


def cell(value):
    """Neutralise values a spreadsheet would read as a formula."""
    text = "" if value is None else str(value)
    return "'" + text if text.startswith(("=", "+", "-", "@", "\t", "\r")) else text


header = ["shows", "email", "emailSource", "website", "episodesPerMonth", "guestEpisodeShare", "guestEvidence", "appleUrl"]
with open("guest-shortlist.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow(header)
    for p in by_email.values():
        row = [
            "; ".join(p["shows"]),
            p["email"],
            p.get("emailSource"),
            p.get("website"),
            p.get("publishingFrequency"),
            p.get("guestEpisodeShare"),
            "; ".join(p.get("guestEvidence", [])),
            p.get("appleUrl"),
        ]
        writer.writerow([cell(v) for v in row])

print(f"{len(podcasts)} podcasts, {len(by_email)} unique inboxes -> guest-shortlist.csv")
