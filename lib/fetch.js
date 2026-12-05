import { fetchText, parseFeed } from './rss.js';

const MENA = /(egypt|cairo|alexandria|mena|dubai|abu dhabi|riyadh|jeddah|amman|doha|kuwait|casablanca|tunis|manama|beirut|online|virtual|saudi|emirates|qatar|bahrain|oman|lebanon|jordan|morocco|tunisia|africa)/i;
const CONFS_TOPICS = ['general', 'javascript', 'ux', 'tech'];
const CONFS_YEARS = [new Date().getUTCFullYear(), new Date().getUTCFullYear() + 1];

async function loadConfs() {
  const items = [];
  for (const y of CONFS_YEARS) {
    for (const topic of CONFS_TOPICS) {
      const url = `https://raw.githubusercontent.com/tech-conferences/conference-data/main/conferences/${y}/${topic}.json`;
      try {
        const raw = await fetchText(url);
        const arr = JSON.parse(raw);
        const today = new Date().toISOString().slice(0, 10);
        const horizon = new Date(Date.now() + 120 * 864e5).toISOString().slice(0, 10);
        for (const c of arr) {
          if (c.startDate && (c.startDate < today || c.startDate > horizon)) continue;
          const where = `${c.city || ''} ${c.country || ''}`;
          if (!c.online && !MENA.test(where)) continue;
          const place = c.online ? 'Online' : [c.city, c.country].filter(Boolean).join(', ');
          const bits = [`${c.startDate}${c.endDate && c.endDate !== c.startDate ? ` → ${c.endDate}` : ''}`, place];
          if (c.cfpEndDate) bits.push(`CFP closes ${c.cfpEndDate}`);
          items.push({
            title: `${c.name}${place ? ` — ${place}` : ''}`,
            link: c.url,
            summary: `${c.name}. ${bits.filter(Boolean).join(' · ')}`,
            published: null,
            source: 'tech-conferences',
          });
        }
      } catch { /* one topic/year missing is fine */ }
    }
  }
  return items;
}

async function loadOpenAlex() {
  const from = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const url = `https://api.openalex.org/works?filter=from_publication_date:${from},type:article&sort=publication_date:desc&per-page=20&select=id,doi,title,publication_date,primary_location`;
  const raw = await fetchText(url);
  const j = JSON.parse(raw);
  return (j.results || []).map((w) => ({
    title: w.title || '(untitled)',
    link: w.doi || w.id,
    summary: `${w.primary_location?.source?.display_name || 'OpenAlex'} · ${w.publication_date || ''}`,
    published: w.publication_date ? new Date(w.publication_date).toISOString() : null,
    source: 'OpenAlex',
  }));
}

async function loadNvd() {
  const end = new Date();
  const start = new Date(Date.now() - 3 * 864e5);
  const f = (d) => d.toISOString().replace(/\.\d+Z$/, '.000+00:00');
  const url = `https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=${encodeURIComponent(f(start))}&pubEndDate=${encodeURIComponent(f(end))}&resultsPerPage=25`;
  const raw = await fetchText(url, { timeout: 20000 });
  const j = JSON.parse(raw);
  const RELEVANT = ['javascript', 'node', 'npm', 'react', 'next', 'chrome', 'browser', 'figma', 'python',
    'git', 'docker', 'postgres', 'android', 'ios', 'api', 'cloud', 'typescript', 'wordpress', 'ssh', 'vpn', 'windows'];
  return (j.vulnerabilities || []).map((v) => {
    const c = v.cve || {};
    const desc = (c.descriptions || []).find((d) => d.lang === 'en')?.value || '';
    const sev = c.metrics?.cvssMetricV31?.[0]?.cvssData?.baseSeverity || c.metrics?.cvssMetricV30?.[0]?.cvssData?.baseSeverity || '';
    return {
      title: `${c.id || 'CVE'}${sev ? ` · ${sev}` : ''} — ${desc.slice(0, 90)}`,
      link: `https://nvd.nist.gov/vuln/detail/${c.id}`,
      summary: desc,
      published: c.published ? new Date(c.published).toISOString() : null,
      source: 'NVD',
      severity: sev,
    };
  })
    .filter((x) => {
      if (x.severity !== 'HIGH' && x.severity !== 'CRITICAL') return false;
      const t = `${x.title} ${x.summary}`.toLowerCase();
      return RELEVANT.some((k) => t.includes(k));
    });
}

async function loadRemotive() {
  const raw = await fetchText('https://remotive.com/api/remote-jobs?limit=15&category=software-dev');
  const j = JSON.parse(raw);
  return (j.jobs || []).map((x) => ({
    title: `${x.title} — ${x.company_name}`,
    link: x.url,
    summary: `${x.candidate_required_location || 'Remote'} · ${x.job_type || ''} · ${String(x.description || '').replace(/<[^>]+>/g, ' ').slice(0, 200)}`,
    published: x.publication_date ? new Date(x.publication_date).toISOString() : null,
    source: 'Remotive',
  }));
}

async function loadArbeitnow() {
  const raw = await fetchText('https://arbeitnow.com/api/job-board-api', { timeout: 20000 });
  const j = JSON.parse(raw);
  return (j.data || []).slice(0, 20).map((x) => ({
    title: `${x.title} — ${x.company_name}`,
    link: x.url,
    summary: `${x.location || ''} · ${(x.tags || []).slice(0, 5).join(', ')}`,
    published: x.created_at ? new Date(x.created_at * 1000).toISOString() : null,
    source: 'Arbeitnow',
  }));
}

async function loadHn(src) {
  const days = src.days || 7;
  const since = Math.floor((Date.now() - days * 864e5) / 1000);
  const params = new URLSearchParams({
    query: src.query || '',
    tags: src.tags || 'story',
    hitsPerPage: String(src.limit || 15),
    numericFilters: `created_at_i>${since},points>${src.pointsMin ?? 5}`,
  });
  const raw = await fetchText(`https://hn.algolia.com/api/v1/search?${params}`);
  const j = JSON.parse(raw);
  return (j.hits || []).map((h) => ({
    title: h.title || h.story_title || '(untitled)',
    link: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    summary: [`${h.points ?? 0} points · ${h.num_comments ?? 0} comments`,
      String(h.story_text || h.comment_text || '').replace(/<[^>]+>/g, ' ').slice(0, 350)].filter(Boolean).join(' · '),
    published: h.created_at ? new Date(h.created_at).toISOString() : null,
    source: 'Hacker News',
  }));
}


async function loadCodeforces() {
  const raw = await fetchText('https://codeforces.com/api/contest.list');
  const j = JSON.parse(raw);
  if (j.status !== 'OK') throw new Error('codeforces api not OK');
  return (j.result || [])
    .filter((c) => c.phase === 'BEFORE' && c.startTimeSeconds)
    .slice(0, 15)
    .map((c) => ({
      title: `${c.name} — ${c.type || 'Contest'}`,
      link: `https://codeforces.com/contest/${c.id}`,
      summary: `Starts ${new Date(c.startTimeSeconds * 1000).toISOString().slice(0, 16).replace('T', ' ')} UTC · ${Math.round((c.durationSeconds || 0) / 3600 * 10) / 10}h · ${c.type || ''}`,
      published: new Date(c.startTimeSeconds * 1000 - 864e5).toISOString(),
      source: 'Codeforces',
    }));
}

function findKey(o, key, depth = 0) {
  if (!o || depth > 8) return null;
  if (Array.isArray(o)) {
    for (const v of o) { const r = findKey(v, key, depth + 1); if (r) return r; }
    return null;
  }
  if (typeof o === 'object') {
    if (o[key]) return o[key];
    for (const v of Object.values(o)) { const r = findKey(v, key, depth + 1); if (r) return r; }
  }
  return null;
}

async function loadGdg(src) {
  const chapters = src.chapters || ['gdg-cairo'];
  const out = [];
  for (const ch of chapters) {
    try {
      const html = await fetchText(`https://gdg.community.dev/${ch}/`, { timeout: 20000 });
      const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (!m) continue;
      const data = JSON.parse(m[1]);
      const upcoming = findKey(data, 'upcomingEvents');
      const results = upcoming?.results || [];
      for (const e of results) {
        if (!e.title || !e.url) continue;
        const when = e.start_date ? new Date(e.start_date) : null;
        out.push({
          title: `${e.title} — ${ch.replace(/^gdg-/, 'GDG ').replace(/-/g, ' ')}`,
          link: e.url,
          summary: [when ? `${when.toISOString().slice(0, 16).replace('T', ' ')} UTC` : '', e.event_type_title || '',
            String(e.description_short || e.description || '').replace(/<[^>]+>/g, ' ').slice(0, 200)].filter(Boolean).join(' · '),
          published: when ? when.toISOString() : null,
          source: 'GDG',
          upcoming: true,
        });
      }
    } catch { /* a chapter being down must not break the tick */ }
  }
  return out;
}

// dev.events publishes every event's date inside the description ("happening on December 10, 2026, Online").
// Keep only events that are upcoming and reachable from Egypt: online, Egypt, or MENA.
async function loadDevEvents(src) {
  const xml = await fetchText(src.url || 'https://dev.events/rss.xml');
  const items = parseFeed(xml, 'dev.events');
  const out = [];
  for (const it of items) {
    const m = String(it.summary).match(/happening on ([A-Z][a-z]+ \d{1,2}, \d{4}),\s*([^.]*)/);
    if (!m) continue;
    const when = new Date(`${m[1]} UTC`);
    if (Number.isNaN(when.getTime())) continue;
    const days = (when.getTime() - Date.now()) / 864e5;
    if (days < 0 || days > 100) continue;
    const place = (m[2] || '').trim();
    if (!MENA.test(place)) continue;
    out.push({
      ...it,
      title: `${it.title} — ${place || 'Online'}`,
      published: when.toISOString(),
      summary: `${when.toISOString().slice(0, 10)} · ${place}`,
      upcoming: true,
    });
  }
  return out;
}


async function loadUnstop(src) {
  const raw = await fetchText('https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&per_page=25', { timeout: 20000 });
  const j = JSON.parse(raw);
  const rows = j?.data?.data || [];
  const out = [];
  for (const r of rows) {
    if (!r.title) continue;
    const region = String(r.region || '').toLowerCase();
    if (region && region !== 'online' && region !== 'hybrid') continue;
    const closes = r.end_date ? String(r.end_date).slice(0, 10) : '';
    out.push({
      title: `${r.title}${closes ? ` — closes ${closes}` : ''}${region ? ` · ${region}` : ''}`,
      link: r.public_url ? `https://unstop.com/${String(r.public_url).replace(/^\//, '')}` : (r.seo_url || 'https://unstop.com/competitions'),
      summary: [r.organisation?.name || '', closes ? `closes ${closes}` : '', region].filter(Boolean).join(' · ').slice(0, 300),
      published: null,
      source: 'Unstop',
    });
  }
  return out;
}

export async function fetchSource(src) {
  let items = [];
  switch (src.kind) {
    case 'rss': items = parseFeed(await fetchText(src.url), src.label); break;
    case 'confs': items = await loadConfs(); break;
    case 'openalex': items = await loadOpenAlex(); break;
    case 'nvd': items = await loadNvd(); break;
    case 'remotive': items = await loadRemotive(); break;
    case 'arbeitnow': items = await loadArbeitnow(); break;
    case 'hn': items = await loadHn(src); break;
    case 'codeforces': items = await loadCodeforces(); break;
    case 'gdg': items = await loadGdg(src); break;
    case 'unstop': items = await loadUnstop(); break;
    case 'devevents': items = await loadDevEvents(src); break;
    default: throw new Error(`unknown source kind ${src.kind}`);
  }
  const clean = items
    .filter((i) => i && i.title && i.link)
    .map((i) => ({ ...i, sourceId: src.id, source: i.source || src.label, tier: src.tier, only: src.only || null }));
  clean.sort((a, b) => Date.parse(b.published || 0) - Date.parse(a.published || 0));
  return clean.slice(0, src.cap || 25);
}

export async function fetchAllSources(sources, { concurrency = 8 } = {}) {
  const out = [];
  const health = {};
  let idx = 0;
  async function worker() {
    while (idx < sources.length) {
      const src = sources[idx++];
      try {
        const items = await fetchSource(src);
        health[src.id] = { ok: true, count: items.length, at: new Date().toISOString() };
        out.push(...items);
      } catch (e) {
        health[src.id] = { ok: false, count: 0, at: new Date().toISOString(), error: String(e.message || e).slice(0, 140) };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, sources.length) }, worker));
  return { items: out, health };
}
