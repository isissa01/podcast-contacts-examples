"""One-off search: find podcasts on a topic, with their public business inbox if they list one.

    APIFY_TOKEN=... python run.py

Cost: $0.004 per podcast, plus $0.036 per podcast row with an eligible inbox. This run
returns at most 10 podcasts (at most about $0.40). max_total_charge_usd caps it anyway.
"""

import json
import os
import sys
from decimal import Decimal

from apify_client import ApifyClient

token = os.environ.get("APIFY_TOKEN")
if not token:
    sys.exit("Set the APIFY_TOKEN environment variable (Apify Console -> Settings -> API & Integrations).")

client = ApifyClient(token)

run_input = {
    "searchKeywords": ["marketing"],  # topics searched in the Apple Podcasts directory
    "maxPodcastsPerKeyword": 10,
    "countries": ["us"],  # Apple storefronts, not the host's location
    # "categories": ["True Crime"], "maxPodcastsPerCategory": 10,  # or read an Apple top chart
    # "podcasts": ["1200361736"],  # or enrich shows you already know (Apple URL, Apple ID or RSS URL)
    # "onlyWithEmail": True,  # keep only shows with an eligible inbox
}

run = client.actor("isissa01/podcast-contacts").call(
    run_input=run_input,
    max_total_charge_usd=Decimal("0.5"),
)
if run is None:
    sys.exit("The run did not start.")
print(f"Run {run.id} finished with status {run.status}")

podcasts = list(client.dataset(run.default_dataset_id).iterate_items())
print(f"{len(podcasts)} podcasts, {sum(1 for p in podcasts if p.get('email'))} with a business inbox")
for p in podcasts:
    print(
        f"{p['title']} | {p.get('email') or '-'} ({p.get('emailSource') or 'none'}) | "
        f"{p.get('publishingFrequency')} eps/month | guests={p.get('interviewsGuests')}"
    )

# Output and email-source counts, plus any inputs that failed.
store = client.key_value_store(run.default_key_value_store_id)
for key in ("RUN_SUMMARY", "ERRORS"):
    record = store.get_record(key)
    if record:
        print(f"{key}:", json.dumps(record["value"], indent=2))
