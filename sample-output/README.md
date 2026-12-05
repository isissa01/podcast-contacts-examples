# Sample output

`podcasts.json` and `podcasts.csv` hold the 10 records from one run of the actor on 5 December 2026, with this input (other settings at their defaults):

```json
{ "searchKeywords": ["marketing"], "maxPodcastsPerKeyword": 10, "countries": ["us"] }
```

4 of the 10 rows have a business inbox (3 from the RSS owner entry, 1 from the show's website). This is one small run, not a typical hit rate.

## Changes from the raw dataset

- **Every email address is masked** (`he***@domain.com`), in all fields. Real runs return full addresses.
- Phone numbers are masked by the same script if present; it found none to mask in these records.
- Descriptions have whitespace collapsed and are cut to about 300 characters.
- The CSV holds a subset of the fields. Lists are joined with `; ` and `socials` is written as `name: url` pairs. Apify's own CSV export lays out columns differently.

Show, author and owner names, and episode titles (which can name guests), appear as the shows publish them. These records are for illustrating the data shape. Don't use them as an outreach list. Feeds change, so values go out of date.
