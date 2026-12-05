import { SOURCES } from './sources.js';
import { WEEKLY, RADAR_BY_KEY } from './radars.js';
import { fetchAllSources } from './fetch.js';
import { classify, titleKey } from './classify.js';
import { loadState, saveState, pruneSeen } from './store.js';
import { sendLong } from './tg.js';
import { ymd, localParts, ageHours } from './time.js';
import { buildInstant, buildDigest, buildDailyFeed } from './format.js';

const MAX_BUFFER = 70;
const INSTANT_PER_MSG = 6;
const INSTANT_PER_HOUR = 4;
const FEED_SIZE = 10;
const FEED_PER_RADAR = 3;

const slim = (it) => ({
  title: it.title, link: it.link, source: it.source, published: it.published,
  score: it.score, section: it.section, radar: it.radar, tier: it.tier,
  fk: titleKey(it.title), inFeed: false,
});

async function collect(sources = SOURCES) {
  const { items, health } = await fetchAllSources(sources);
  return { classified: classify(items), health, count: items.length };
}

function pickDiverse(pool, size = FEED_SIZE, perRadar = FEED_PER_RADAR) {
  const seenTitles = new Set();
  const perCount = new Map();
  const out = [];
  for (const it of pool) {
    if (seenTitles.has(it.fk)) continue;
    const n = perCount.get(it.radar) || 0;
    if (n >= perRadar) continue;
    seenTitles.add(it.fk);
    perCount.set(it.radar, n + 1);
    out.push(it);
    if (out.length >= size) break;
  }
  return out;
}

function shiftYmd(dateStr, deltaDays) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

// A radar is due when its most recent scheduled slot has not been covered yet.
// That sends it on its day, and still catches up if a tick was missed that day.
function dueDigests(state, now) {
  const p = localParts(now);
  const today = ymd(now);
  const due = [];
  for (const r of WEEKLY) {
    let diff = (p.weekday - r.weekday + 7) % 7;
    if (diff === 0 && p.hour < r.hour) diff = 7;
    const slot = shiftYmd(today, -diff);
    const last = state.lastDigest[r.key];
    if (last && last >= slot) continue;
    if (!last && slot !== today) {
      state.lastDigest[r.key] = slot;
      state._quietCover = true;
      continue;
    }
    due.push(r);
  }
  return due;
}

export async function runTick({ now = new Date(), dryRun = false } = {}) {
  const state = await loadState();
  const out = { ok: true, dryRun, at: now.toISOString(), collected: 0, fresh: 0, instant: [], digests: [], feed: null, errors: [] };
  let changed = false;

  // Two tickers (Apps Script every 5 min, GitHub Actions, the Vercel cron) can
  // land at the same moment. A short claim in the shared state keeps the loser
  // from collecting and sending the same items twice.
  if (!dryRun) {
    const held = state.lock?.until ? Date.parse(state.lock.until) : 0;
    if (held > now.getTime()) return { ...out, skipped: 'locked', lockUntil: state.lock.until };
    state.lock = { until: new Date(now.getTime() + 150000).toISOString() };
    changed = true;
  }

  const { classified, health, count } = await collect();
  out.collected = count;
  state.health = { ...state.health, ...health };

  const fresh = [];
  for (const c of classified) {
    if (c.keys.some((k) => state.seen[k])) continue;
    for (const k of c.keys) state.seen[k] = now.toISOString();
    fresh.push(c);
    changed = true;
  }
  out.fresh = fresh.length;

  const byRadar = new Map();
  for (const c of fresh) {
    if (!byRadar.has(c.radar)) byRadar.set(c.radar, []);
    byRadar.get(c.radar).push(c);
  }

  const owner = state.owner;
  const canSend = Boolean(owner) && !state.paused && !dryRun;

  for (const [key, arr] of byRadar) {
    const radar = RADAR_BY_KEY[key];
    if (!radar) continue;
    const sorted = [...arr].sort((a, b) => b.score - a.score);
    const instant = sorted.filter((x) => x.instant);
    const rest = sorted.filter((x) => !x.instant);

    const buf = state.buffers[key] || [];
    const perSource = new Map();
    for (const it of buf) perSource.set(it.source, (perSource.get(it.source) || 0) + 1);
    for (const it of rest) {
      const n = perSource.get(it.source) || 0;
      if (n >= 6) continue;
      perSource.set(it.source, n + 1);
      buf.push(slim(it));
    }
    buf.sort((a, b) => b.score - a.score);
    state.buffers[key] = buf.slice(0, MAX_BUFFER);

    if (instant.length) {
      const hourAgo = Date.now() - 3600e3;
      const win = (state.instantWindow[key] || []).filter((t) => Date.parse(t) >= hourAgo);
      const room = Math.max(0, INSTANT_PER_HOUR - win.length);
      const toSend = room > 0 ? instant.slice(0, INSTANT_PER_MSG) : [];
      out.instant.push({ radar: key, count: toSend.length, held: instant.length - toSend.length });
      if (toSend.length && canSend) {
        try {
          await sendLong(owner, buildInstant(radar, toSend));
          state.instantWindow[key] = [...win, now.toISOString()];
          state.stats.sent += 1;
        } catch (e) { out.errors.push(`instant ${key}: ${e.message}`); }
      }
    }
  }

  const due = dueDigests(state, now);
  if (state._quietCover) { changed = true; delete state._quietCover; }
  for (const radar of due) {
    const buf = state.buffers[radar.key] || [];
    const text = buildDigest(radar, buf);
    out.digests.push({ radar: radar.key, count: buf.length });
    if (canSend) {
      try {
        await sendLong(owner, text);
        state.stats.sent += 1;
        state.lastDigest[radar.key] = ymd(now);
        state.buffers[radar.key] = [];
        changed = true;
      } catch (e) { out.errors.push(`digest ${radar.key}: ${e.message}`); }
    } else if (dryRun) {
      out.preview = text;
    }
  }

  const p = localParts(now);
  const today = ymd(now);
  const feedRadar = RADAR_BY_KEY.feed;
  if (p.hour >= feedRadar.hour && state.lastFeed !== today) {
    const pool = [];
    for (const [key, buf] of Object.entries(state.buffers)) {
      for (const it of buf) {
        if (it.inFeed) continue;
        if (key !== 'feed' && ageHours(it.published) > 36) continue;
        pool.push(it);
      }
    }
    pool.sort((a, b) => b.score - a.score);
    const picked = pickDiverse(pool);
    const text = buildDailyFeed(picked);
    out.feed = { count: picked.length };
    if (canSend && picked.length) {
      try {
        await sendLong(owner, text);
        state.stats.sent += 1;
        state.lastFeed = today;
        const keys = new Set(picked.map((x) => x.fk));
        for (const buf of Object.values(state.buffers)) for (const it of buf) if (keys.has(it.fk)) it.inFeed = true;
        state.buffers.feed = [];
        changed = true;
      } catch (e) { out.errors.push(`feed: ${e.message}`); }
    } else if (dryRun) {
      out.previewFeed = text;
    }
  }

  state.seen = pruneSeen(state.seen, 45);
  state.stats.ticks += 1;
  state.stats.lastTickAt = now.toISOString();
  const lastSave = state.stats.lastSaveAt ? Date.parse(state.stats.lastSaveAt) : 0;
  const idleLongEnough = Date.now() - lastSave > 15 * 60e3;
  if (!dryRun && (changed || idleLongEnough)) {
    state.stats.lastSaveAt = now.toISOString();
    try { await saveState(state); } catch (e) { out.errors.push(`state: ${e.message}`); }
  }
  out.state = { owner: Boolean(owner), paused: state.paused, buffers: Object.fromEntries(Object.entries(state.buffers).map(([k, v]) => [k, v.length])) };
  return out;
}

export async function radarNow(key, { now = new Date(), markSeen = true } = {}) {
  const radar = RADAR_BY_KEY[key];
  if (!radar) throw new Error(`unknown radar: ${key}`);
  const sources = SOURCES.filter((s) => !s.only || s.only.includes(key));
  const { classified } = await collect(sources);
  const items = classified
    .filter((c) => c.radar === key && ageHours(c.published) <= 24 * 7)
    .sort((a, b) => b.score - a.score);
  const dedup = new Map();
  for (const it of items) if (!dedup.has(it.keys[1])) dedup.set(it.keys[1], it);
  const list = [...dedup.values()].slice(0, 24);
  const state = await loadState();
  const buffered = state.buffers[key] || [];
  const merged = [];
  const seen = new Set();
  for (const it of [...list, ...buffered]) {
    const k = titleKey(it.title);
    if (seen.has(k)) continue;
    seen.add(k);
    merged.push(it);
  }
  const text = buildDigest(radar, merged.map((m) => ({ ...m, inFeed: false })));
  if (markSeen && state.owner) {
    for (const it of list) for (const k of it.keys) state.seen[k] = now.toISOString();
    state.buffers[key] = [];
    try { await saveState(state); } catch { /* best effort */ }
  }
  return { radar: radar.key, count: merged.length, text };
}

export async function feedNow({ now = new Date() } = {}) {
  const { classified } = await collect(SOURCES.filter((s) => !s.only || s.only.includes('feed')));
  const items = classified.filter((c) => c.radar === 'feed' && ageHours(c.published) <= 48).sort((a, b) => b.score - a.score);
  const dedup = new Map();
  for (const it of items) if (!dedup.has(titleKey(it.title))) dedup.set(titleKey(it.title), { ...it, fk: titleKey(it.title) });
  const picked = pickDiverse([...dedup.values()]);
  return { count: picked.length, text: buildDailyFeed(picked) };
}
