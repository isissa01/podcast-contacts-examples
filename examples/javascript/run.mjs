// One-off search: find podcasts on a topic, with their public business inbox if they list one.
//
//   APIFY_TOKEN=... node run.mjs
//
// Cost: $0.004 per podcast, plus $0.036 per podcast row with an eligible inbox. This run
// returns at most 10 podcasts (at most about $0.40). maxTotalChargeUsd caps it anyway.

import { ApifyClient } from 'apify-client';

const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Set the APIFY_TOKEN environment variable (Apify Console → Settings → API & Integrations).');
    process.exit(1);
}

const client = new ApifyClient({ token });

const input = {
    searchKeywords: ['marketing'], // topics searched in the Apple Podcasts directory
    maxPodcastsPerKeyword: 10,
    countries: ['us'], // Apple storefronts, not the host's location
    // categories: ['True Crime'], maxPodcastsPerCategory: 10, // or read an Apple top chart
    // podcasts: ['1200361736'], // or enrich shows you already know (Apple URL, Apple ID or RSS URL)
    // onlyWithEmail: true, // keep only shows with an eligible inbox
};

const run = await client.actor('isissa01/podcast-contacts').call(input, { maxTotalChargeUsd: 0.5 });
console.log(`Run ${run.id} finished with status ${run.status}`);

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(`${items.length} podcasts, ${items.filter((p) => p.email).length} with a business inbox`);
console.table(
    items.map((p) => ({
        podcast: p.title,
        email: p.email ?? '',
        source: p.emailSource ?? '',
        perMonth: p.publishingFrequency,
        guests: p.interviewsGuests,
    })),
);

// Output and email-source counts, plus any inputs that failed.
const store = client.keyValueStore(run.defaultKeyValueStoreId);
const summary = await store.getRecord('RUN_SUMMARY');
if (summary) console.log('RUN_SUMMARY:', JSON.stringify(summary.value, null, 2));
const errors = await store.getRecord('ERRORS');
if (errors) console.log('ERRORS:', JSON.stringify(errors.value, null, 2));
