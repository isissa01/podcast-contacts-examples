// Guest-booking shortlist: active podcasts that likely interview guests AND list a public
// show or business inbox. Writes guest-shortlist.csv for human review before any pitching.
//
//   APIFY_TOKEN=... node guest-booking-shortlist.mjs
//
// Cost: every returned row has an inbox, so $0.040 per row. At most 10 rows here
// (about $0.40). maxTotalChargeUsd caps it anyway. This script never sends email.

import { writeFile } from 'node:fs/promises';
import { ApifyClient } from 'apify-client';

const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Set the APIFY_TOKEN environment variable (Apify Console → Settings → API & Integrations).');
    process.exit(1);
}

const client = new ApifyClient({ token });

const input = {
    searchKeywords: ['entrepreneurship', 'startup podcast'],
    maxPodcastsPerKeyword: 5,
    onlyGuestInterviews: true, // heuristic based on recent episode titles and guest tags
    onlyWithEmail: true,
    onlyActive: true,
    activeWithinDays: 90,
};

const run = await client.actor('isissa01/podcast-contacts').call(input, { maxTotalChargeUsd: 0.5 });
console.log(`Run ${run.id} finished with status ${run.status}`);

const { items } = await client.dataset(run.defaultDatasetId).listItems();

// A network may use one inbox for several shows: keep one row per inbox so nobody is pitched twice.
const byEmail = new Map();
for (const p of items) {
    if (!byEmail.has(p.email)) byEmail.set(p.email, { ...p, shows: [p.title] });
    else byEmail.get(p.email).shows.push(p.title);
}

// Quote every cell, and neutralise values a spreadsheet would read as a formula.
const cell = (value) => {
    let text = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
};
const header = ['shows', 'email', 'emailSource', 'website', 'episodesPerMonth', 'guestEpisodeShare', 'guestEvidence', 'appleUrl'];
const rows = [...byEmail.values()].map((p) => [
    p.shows.join('; '),
    p.email,
    p.emailSource,
    p.website,
    p.publishingFrequency,
    p.guestEpisodeShare,
    (p.guestEvidence ?? []).join('; '),
    p.appleUrl,
]);

await writeFile('guest-shortlist.csv', [header, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n');
console.log(`${items.length} podcasts, ${rows.length} unique inboxes → guest-shortlist.csv`);
