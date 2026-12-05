# Podcast email finder API examples: podcast contact emails for guest booking & sponsorships

Code and sample output for the **[Podcast Email & Contact Finder](https://apify.com/isissa01/podcast-contacts)** actor on Apify (`isissa01/podcast-contacts`).

> **This is a client/examples repository.** The actor runs on the Apify platform; this repo only holds examples that call it. The actor's own source code is not here.

The actor finds podcasts by keyword or Apple Podcasts chart, or looks up Apple Podcasts URLs, IDs and RSS feeds you already have. It returns **one row per show** with its public show or business inbox (if it lists one), where that address was found, website and social links, episode cadence, recent episode titles, Apple rating and a guest-interview signal.

| You have | Send |
|---|---|
| A topic | `{"searchKeywords": ["b2b marketing"], "maxPodcastsPerKeyword": 20}` |
| A category | `{"categories": ["True Crime"], "maxPodcastsPerCategory": 20}` |
| Specific shows | `{"podcasts": ["1200361736"]}` |

`email: null` means no eligible inbox was found. The actor never guesses addresses and never sends messages.

## What's in this repo

| Path | What it does |
|---|---|
| [`examples/javascript/run.mjs`](examples/javascript/run.mjs) | Keyword search with contacts (Node.js, `apify-client`) |
| [`examples/javascript/guest-booking-shortlist.mjs`](examples/javascript/guest-booking-shortlist.mjs) | Active guest-interview shows with an inbox, one row per inbox, saved as CSV |
| [`examples/python/run.py`](examples/python/run.py) | Same search in Python |
| [`examples/python/guest_booking_shortlist.py`](examples/python/guest_booking_shortlist.py) | Same shortlist in Python |
| [`examples/curl/run-sync.sh`](examples/curl/run-sync.sh) | One HTTP call that runs the actor and returns the rows (JSON or CSV) |
| [`sample-output/`](sample-output) | 10 records from one run, as JSON and CSV, with emails masked |

## Quick start

You need an [Apify account](https://console.apify.com/sign-up). For the code examples, copy your API token from **Apify Console → Settings → API & Integrations** and export it as `APIFY_TOKEN`. Never put it in a URL or commit it.

### Option 1: Apify Console (no code)

1. Open the [actor page](https://apify.com/isissa01/podcast-contacts) and click **Try for free**.
2. Enter **Search keywords**, choose **Apple Podcasts categories**, or paste **Podcasts**.
3. Click **Start**. View the **Emails & contacts** tab, or download CSV, Excel or JSON.

### Option 2: Node.js (20 or newer)

```bash
cd examples/javascript
npm install
APIFY_TOKEN=<your token> node run.mjs
```

```js
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });
const run = await client.actor('isissa01/podcast-contacts').call(
    { searchKeywords: ['marketing'], maxPodcastsPerKeyword: 10 },
    { maxTotalChargeUsd: 0.5 },
);
const { items } = await client.dataset(run.defaultDatasetId).listItems();
```

### Option 3: Python

```bash
cd examples/python
pip install -r requirements.txt
APIFY_TOKEN=<your token> python run.py
```

### Option 4: plain HTTP (curl)

```bash
curl -X POST "https://api.apify.com/v2/acts/isissa01~podcast-contacts/run-sync-get-dataset-items?format=json&maxTotalChargeUsd=0.5" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"searchKeywords": ["marketing"], "maxPodcastsPerKeyword": 10}'
```

Change `format=json` to `format=csv` to get a CSV file back.

## Build a guest-booking shortlist

```json
{
  "searchKeywords": ["entrepreneurship", "startup podcast"],
  "maxPodcastsPerKeyword": 5,
  "onlyGuestInterviews": true,
  "onlyWithEmail": true,
  "onlyActive": true,
  "activeWithinDays": 90
}
```

```bash
APIFY_TOKEN=<your token> node examples/javascript/guest-booking-shortlist.mjs   # after npm install
APIFY_TOKEN=<your token> python examples/python/guest_booking_shortlist.py
```

Both write `guest-shortlist.csv` to the current folder, merging shows that share an inbox. Check `guestEvidence` and the show's own pitch instructions before contacting anyone: the guest signal is a heuristic, and it does not mean a show accepts pitches.

## Watch for shows you haven't seen yet

Set `onlyNewPodcasts: true` and reuse the same `monitoringId`. Later runs skip shows already delivered to that watchlist, without charging for them. To run it weekly, create an [Apify schedule](https://docs.apify.com/platform/schedules).

```json
{
  "searchKeywords": ["real estate investing"],
  "maxPodcastsPerKeyword": 20,
  "onlyNewPodcasts": true,
  "monitoringId": "real-estate-watchlist"
}
```

- "New" means not delivered to this watchlist before, not recently launched.
- Shows skipped by a filter (for example, no email yet) are checked again next time.
- State is kept in a key-value store named `podcast-contacts-monitor` in *your* Apify account.
- Use a separate `monitoringId` for each search, and don't run the same watchlist concurrently.

## Input

Provide at least one of `searchKeywords`, `categories`, `genreIds` or `podcasts`.

| Field | Type | Default | Notes |
|---|---|---|---|
| `searchKeywords` | string[] | | Topics, searched in the Apple Podcasts directory |
| `categories` | string[] | | Apple Podcasts category names for top charts, e.g. `Marketing`, `True Crime`, `All podcasts` |
| `genreIds` | string[] | | Apple genre IDs, an alternative to category names |
| `podcasts` | string[] | | Apple Podcasts URLs, Apple IDs or RSS feed URLs. Result caps don't apply. No Spotify links |
| `countries` | string[] | `["us"]` | Apple storefronts |
| `maxPodcastsPerKeyword` | integer | `50` | 1-1,000, counted after filters |
| `maxPodcastsPerCategory` | integer | `50` | 1-1,000. Apple charts list up to 200 |
| `onlyWithEmail` | boolean | `false` | Only rows with an eligible inbox |
| `onlyActive` | boolean | `false` | Skip shows with no episode within `activeWithinDays` |
| `activeWithinDays` | integer | `30` | Also defines `isActive` |
| `onlyGuestInterviews` | boolean | `false` | Only shows that likely interview guests |
| `minEpisodes` | integer | | Minimum episode count |
| `languages` | string[] | | Feed language codes; `en` also matches `en-us` |
| `scanWebsite` | boolean | `true` | Check the show's website, plus at most one contact page |
| `includeAppleRatings` | boolean | `true` | Add Apple star rating and count |
| `onlyNewPodcasts` | boolean | `false` | Watchlist mode (see above) |
| `monitoringId` | string | task ID or `default` | Watchlist ID |
| `proxyConfiguration` | object | direct | Optional fixed proxy route for the Apple directory API |

## Output

One dataset record per podcast. Fields that aren't available are omitted, except that `email` is `null` when no inbox qualifies. Full examples: [`sample-output/podcasts.json`](sample-output/podcasts.json), [`sample-output/podcasts.csv`](sample-output/podcasts.csv).

| Field | Description |
|---|---|
| `title`, `author`, `ownerName`, `hosts` | Published show credits. Author or owner may be the network, not the on-air host |
| `email`, `emailSource`, `emails`, `emailDetails` | Best eligible inbox, where it was found, and all eligible inboxes with sources |
| `website`, `socials`, `spotifyUrl`, `youtubeUrl` | Official website and linked profiles |
| `appleId`, `appleUrl`, `feedUrl`, `artworkUrl` | Identifiers, links and cover art |
| `categories`, `language`, `country`, `explicit` | Feed and Apple metadata (`country` is the storefront) |
| `chartRank`, `chartCategory` | For chart sources only |
| `episodeCount`, `firstEpisodeDate`, `lastEpisodeDate` | Public episode count and dates |
| `episodesLast90Days`, `publishingFrequency`, `isActive`, `averageEpisodeDurationMin` | Cadence (frequency is episodes per month) |
| `recentEpisodeTitles` | Five latest episode titles |
| `interviewsGuests`, `guestEpisodeShare`, `guestEvidence` | Guest-interview heuristic and matching titles |
| `appleRating`, `appleRatingCount` | Public storefront rating |
| `description`, `hostingPlatform`, `fundingUrl` | Show description, podcast host, support link |
| `input`, `searchKeyword`, `scrapedAt` | Which input produced the row, and when |

Each run also writes `RUN_SUMMARY` (output and email-source counts) and `ERRORS` (failed inputs and reasons) to its default key-value store.

### Where emails come from

| `emailSource` | Meaning |
|---|---|
| `rss-owner`, `rss-editor` | The show's published RSS owner or managing editor entry |
| `rss-description` | Contact-labeled text in the show description, corroborated by the show's domain or a known public business inbox domain |
| `episode-notes` | Similar text repeated in at least two recent episodes, when there is no channel-level inbox |
| `website` | Visible text or a mail link on the official website, with at most one follow-up contact page |

Only recognizable **role inboxes at business domains** qualify. Personal-name mailboxes, consumer webmail, hosting relays, platform defaults and support/careers/privacy inboxes are excluded.

## Ready-made tasks on Apify

Each opens with the input already filled in:

- [Find business podcasts that interview guests](https://apify.com/isissa01/podcast-contacts/examples/business-podcasts-guest-interviews)
- [Get contact emails for true-crime podcasts](https://apify.com/isissa01/podcast-contacts/examples/true-crime-podcast-contacts)
- [Find marketing podcasts for sponsorship outreach](https://apify.com/isissa01/podcast-contacts/examples/marketing-podcast-sponsorship)
- [Find startup podcasts to pitch as a guest](https://apify.com/isissa01/podcast-contacts/examples/startup-guest-pitches)
- [Find Health & Fitness podcasts in the UK chart](https://apify.com/isissa01/podcast-contacts/examples/uk-health-fitness-podcasts)
- [Track new real estate investing podcasts](https://apify.com/isissa01/podcast-contacts/examples/new-real-estate-podcasts)
- [Enrich a podcast list with emails and socials](https://apify.com/isissa01/podcast-contacts/examples/enrich-podcast-list)

## Pricing

Pay per result:

- **$0.004** per podcast returned
- **+ $0.036** when that podcast row has an eligible public show or business inbox (charged once per row, not per address)

So a row with an inbox costs $0.04. For example, 200 shows of which 80 have an inbox cost `200 × $0.004 + 80 × $0.036 = $3.68`. Filtered-out shows, failed inputs and shows skipped by `onlyNewPodcasts` are not charged for these two events. There is also a small Actor start event, and separate platform charges may apply. The [actor's pricing tab](https://apify.com/isissa01/podcast-contacts) is authoritative, including any plan-based discounts.

**Hit rate:** in a 300-show US sample (December 2026, no filters; True Crime and Marketing charts plus six keyword searches), **24%** of returned shows had an eligible inbox (20% and 28% in the two 150-show halves). It varies by niche, and this is not a directory-wide rate or an inbox verification result.

The API examples pass a `maxTotalChargeUsd` cap. Raise it when you raise result limits, or the run stops at the cap.

## Limitations

- **Apple search and charts are finite.** Search typically returns up to around 100 candidates per keyword and storefront; charts list up to 200. Narrow filters may return fewer rows than requested.
- **Not every show has an eligible inbox.** It may use a form, a personal mailbox or only social accounts.
- **No inbox verification or guessing,** and no listener counts or audience demographics.
- **Some shows can't be read:** dead feeds, publisher restrictions, unavailable robots policies, login-only or paid-only shows. Website checks don't run JavaScript or follow redirects to unrelated domains.
- **RSS archives may be partial** or capped at 6 MB, so `firstEpisodeDate` is not a verified launch date.
- **The guest signal is imperfect** and works best in English.
- **Shared inboxes:** a network may use one address for several shows. Deduplicate by `email` before outreach.
- **Spotify** links appear only when the show links them; Spotify is not queried.
- **`run-sync` endpoints wait up to 300 seconds.** For large lists, start an async run and read the dataset when it finishes.

## Responsible use

- The actor returns **public business and show inboxes only**. Don't use the results to hunt for hosts' personal addresses.
- **A public listing is not consent to receive pitches.** Follow the publisher's instructions and the rules that apply to you, including **CAN-SPAM**, **GDPR** and local electronic marketing rules.
- Where required, have a lawful basis, say who you are and where you got the address, offer an unsubscribe route, honor objections, and keep only the data you need.
- Review each row before sending. Show descriptions are published text and are not screened for names, phone numbers or postal details.

This is not legal advice.

## FAQ

**How do I find a podcast's contact email?**
Pass the show's Apple Podcasts URL, Apple ID or RSS feed URL in `podcasts`. If the show lists an eligible business inbox in its feed or on its website, the row includes it and its source.

**Can I find podcasts to pitch as a guest?**
Yes. Combine `onlyGuestInterviews` and `onlyWithEmail`, as in the [shortlist example](#build-a-guest-booking-shortlist).

**Can I find podcasts to sponsor?**
You can build a prospect list from the Apple charts or keywords, with inboxes, cadence and ratings. The actor doesn't report ad slots, rates or audience size.

**Why is `email` null?**
No eligible inbox was found. That doesn't mean the show can't be contacted.

**How do I export to CSV?**
Run [`run-sync.sh`](examples/curl/run-sync.sh) with `FORMAT=csv`, or export the dataset from Apify Console.

## Links

- Actor on Apify Store: https://apify.com/isissa01/podcast-contacts
- Apify API client for JavaScript: https://docs.apify.com/api/client/js/
- Apify API client for Python: https://docs.apify.com/api/client/python/
- Apify API reference: https://docs.apify.com/api/v2
- Related actor: [YouTube Channel Email & Contact Extractor](https://apify.com/isissa01/youtube-channel-contacts)

Questions or a show that doesn't resolve? Open an issue on the actor's [Issues tab](https://apify.com/isissa01/podcast-contacts/issues).

## License

The examples in this repository are MIT licensed (see [LICENSE](LICENSE)). The actor itself is a paid service on Apify and is not covered by this license. Sample data comes from publicly published podcast information and is not covered by this license either.
