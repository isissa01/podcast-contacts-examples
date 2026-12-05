#!/usr/bin/env bash
# Run the actor synchronously and get the podcasts back in the HTTP response.
#
#   APIFY_TOKEN=... ./run-sync.sh            # JSON
#   APIFY_TOKEN=... FORMAT=csv ./run-sync.sh # CSV
#
# The token goes in the Authorization header, never in the URL.
# run-sync endpoints wait up to 300 seconds. For large lists, start the run
# asynchronously (POST /v2/acts/isissa01~podcast-contacts/runs) and read the
# dataset when it finishes.
# Cost: $0.004 per podcast + $0.036 per row with an eligible inbox (at most 10 rows
# here). maxTotalChargeUsd=0.5 caps this call at $0.50.

set -euo pipefail

: "${APIFY_TOKEN:?Set APIFY_TOKEN (Apify Console -> Settings -> API & Integrations)}"
FORMAT="${FORMAT:-json}"

curl --fail-with-body -sS -X POST \
  "https://api.apify.com/v2/acts/isissa01~podcast-contacts/run-sync-get-dataset-items?format=${FORMAT}&clean=true&maxTotalChargeUsd=0.5" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "searchKeywords": ["marketing"],
    "maxPodcastsPerKeyword": 10,
    "countries": ["us"]
  }'
