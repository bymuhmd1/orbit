// Live dry-run: fetch every source, classify, print counts and one sample message.
// No state writes, no telegram sends.
import { SOURCES } from '../lib/sources.js';
import { fetchAllSources } from '../lib/fetch.js';
import { classify } from '../lib/classify.js';
import { RADARS, RADAR_BY_KEY, WEEKLY } from '../lib/radars.js';
import { buildDigest, buildDailyFeed } from '../lib/format.js';
import { titleKey } from '../lib/classify.js';

const { items, health } = await fetchAllSources(SOURCES);
const bad = Object.entries(health).filter(([, v]) => !v.ok);
console.log(`sources ok ${SOURCES.length - bad.length}/${SOURCES.length}, raw items ${items.length}`);
for (const [id, h] of bad) console.log(`  FAIL ${id}: ${h.error}`);

const classified = classify(items);
const per = {};
for (const c of classified) per[c.radar] = (per[c.radar] || 0) + 1;
console.log('classified per radar:', per);

const which = process.argv[2] || 'grants';
const radar = RADAR_BY_KEY[which];
const list = classified.filter((c) => c.radar === which).sort((a, b) => b.score - a.score);
const dedup = new Map();
for (const it of list) if (!dedup.has(titleKey(it.title))) dedup.set(titleKey(it.title), it);
const top = [...dedup.values()].slice(0, 20);
console.log(`\n--- ${which}: ${top.length} items (top score ${top[0]?.score ?? 0}) ---`);
console.log(buildDigest(radar, top).slice(0, 2200));
