// Minimal, dependency-free RSS 2.0 / Atom / RDF parser. Enough for feed reading.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };

export function decode(s = '') {
  return String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-zA-Z#0-9]+);/g, (m, k) => (ENT[k] !== undefined ? ENT[k] : m));
}

export function stripHtml(s = '') {
  const unwrapped = String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return decode(
    unwrapped
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function firstTag(block, names) {
  for (const n of names) {
    const re = new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i');
    const m = block.match(re);
    if (m && m[1] && m[1].trim()) return m[1];
  }
  return '';
}

function atomLink(block) {
  const alt = block.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)
    || block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["']/i);
  if (alt) return decode(alt[1]);
  const any = block.match(/<link\b[^>]*href=["']([^"']+)["']/i);
  if (any) return decode(any[1]);
  return stripHtml(firstTag(block, ['link']));
}

function toDate(s) {
  if (!s) return null;
  const t = Date.parse(s.trim());
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

export function parseFeed(xml, sourceLabel = '') {
  const items = [];
  const blocks = String(xml).match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) || [];
  for (const b of blocks) {
    const title = stripHtml(firstTag(b, ['title']));
    if (!title) continue;
    const link = atomLink(b) || stripHtml(firstTag(b, ['guid', 'id']));
    const summaryRaw = firstTag(b, ['description', 'summary', 'content:encoded', 'content']);
    const summary = stripHtml(summaryRaw).slice(0, 600);
    const published = toDate(firstTag(b, ['pubDate', 'published', 'updated', 'dc:date', 'date']));
    const author = stripHtml(firstTag(b, ['author', 'dc:creator', 'name'])).slice(0, 80);
    items.push({ title, link, summary, published, author, source: sourceLabel });
  }
  return items;
}

export async function fetchText(url, { timeout = 15000, headers = {} } = {}) {
  const res = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(timeout),
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; OrbitBot/1.0; +https://github.com/bymuhmd1/orbit)',
      accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/xml;q=0.9, */*;q=0.8',
      ...headers,
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}
