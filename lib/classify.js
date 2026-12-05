import { createHash } from 'node:crypto';
import { RADARS } from './radars.js';
import { ageHours } from './time.js';

const INTEREST = ['ui/ux', 'ux', 'design', 'figma', 'frontend', 'react', 'next.js', 'javascript', 'typescript',
  'ai', 'llm', 'product', 'startup', 'egypt', 'mena', 'remote', 'accessibility', 'hackathon', 'scholarship',
  'fellowship', 'free', 'open source', 'career', 'learning'];
const NOISE = ['sponsored', 'coupon', 'discount code', 'giveaway', 'black friday', 'webinar replay',
  'press release', 'advertorial', 'affiliate', 'casino', 'crypto airdrop', 'nft drop'];

const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
export const urlKey = (u) => createHash('sha1').update(String(u || '').replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase()).digest('hex').slice(0, 16);
export const titleKey = (t) => createHash('sha1').update(norm(t).replace(/[^a-z0-9\u0600-\u06FF ]/g, '')).digest('hex').slice(0, 16);
export const itemKeys = (item) => [`u:${urlKey(item.link)}`, `t:${titleKey(item.title)}`];

function textOf(item) { return norm(`${item.title} ${item.summary}`); }

export function scoreItem(item, radar) {
  const t = textOf(item);
  let s = 25;
  if (item.tier === 1) s += 20; else if (item.tier === 2) s += 10;
  const prio = radar.priority.filter((k) => t.includes(k)).length;
  s += Math.min(24, prio * 8);
  const interest = INTEREST.filter((k) => t.includes(k)).length;
  s += Math.min(15, interest * 5);
  const age = ageHours(item.published);
  if (age <= 24) s += 15; else if (age <= 72) s += 8; else if (age <= 168) s += 3;
  if (NOISE.some((k) => t.includes(k))) s -= 35;
  const closes = item.title.match(/closes (\d{4}-\d{2}-\d{2})/);
  if (closes && Date.parse(closes[1]) > Date.now()) s += 12;
  return Math.max(0, Math.min(100, Math.round(s)));
}

export function sectionFor(item, radar) {
  const t = textOf(item);
  for (const sec of radar.sections || []) {
    if (sec.has.some((k) => t.includes(k))) return sec.label;
  }
  return (radar.sections && radar.sections.length) ? 'أخرى' : radar.name;
}

export function qualifies(item, radar) {
  const t = textOf(item);
  const scoped = item.only ? item.only.includes(radar.key) : true;
  if (!scoped) return false;
  const hit = radar.include.some((k) => t.includes(k));
  if (item.only && item.only.length === 1 && item.only[0] === radar.key) return true;
  return hit;
}

export function isInstant(item, radar, score) {
  if (!radar.instant || !radar.instant.length) return false;
  const t = textOf(item);
  return score >= 68 && radar.instant.some((k) => t.includes(k));
}

export function classify(items, radars = RADARS) {
  const out = [];
  for (const item of items) {
    if (item.published && ageHours(item.published) > 24 * 21) continue;
    for (const radar of radars) {
      if (!qualifies(item, radar)) continue;
      const score = scoreItem(item, radar);
      out.push({
        ...item,
        radar: radar.key,
        score,
        section: sectionFor(item, radar),
        instant: isInstant(item, radar, score),
        keys: itemKeys(item),
      });
    }
  }
  return out;
}
