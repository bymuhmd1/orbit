// Offline checks: feed parsing, classification, dedupe keys, message building, chunking.
import assert from 'node:assert/strict';
import { parseFeed, stripHtml, decode } from '../lib/rss.js';
import { classify, scoreItem, itemKeys, titleKey } from '../lib/classify.js';
import { buildDigest, buildInstant, buildDailyFeed, helpText, scheduleText, radarsText } from '../lib/format.js';
import { chunk, esc } from '../lib/tg.js';
import { RADAR_BY_KEY, WEEKLY } from '../lib/radars.js';
import { SOURCES } from '../lib/sources.js';
import { localParts, ymd } from '../lib/time.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log(`  ok  ${name}`); };

const RSS = `<?xml version="1.0"?><rss><channel><title>Feed</title>
<item><title><![CDATA[Fully funded scholarship in Japan]]></title><link>https://ex.com/a?utm_source=x</link>
<description>&lt;p&gt;Deadline 20 December. Apply now.&lt;/p&gt;</description><pubDate>Sat, 05 Dec 2026 09:00:00 GMT</pubDate></item>
<item><title>Sponsored: buy crypto now</title><link>https://ex.com/spam</link><description>giveaway</description></item>
</channel></rss>`;

const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom">
<entry><title>New HCI study on accessible design systems</title><link rel="alternate" href="https://arxiv.org/abs/2612.00001"/>
<summary>A study of accessibility in design systems.</summary><published>2026-12-04T10:00:00Z</published></entry></feed>`;

console.log('rss');
t('parses rss items', () => {
  const items = parseFeed(RSS, 'Test');
  assert.equal(items.length, 2);
  assert.equal(items[0].title, 'Fully funded scholarship in Japan');
  assert.equal(items[0].link, 'https://ex.com/a?utm_source=x');
  assert.match(items[0].summary, /Deadline 20 December/);
  assert.equal(items[0].source, 'Test');
});
t('parses atom entries', () => {
  const items = parseFeed(ATOM, 'arXiv');
  assert.equal(items.length, 1);
  assert.equal(items[0].link, 'https://arxiv.org/abs/2612.00001');
  assert.ok(items[0].published.startsWith('2026-12-04'));
});
t('decodes entities and strips html', () => {
  assert.equal(stripHtml('<p>a &amp; b</p><script>x</script>'), 'a & b');
  assert.equal(decode('&#8217;'), '\u2019');
});

console.log('classify');
const items = parseFeed(RSS, 'Test').map((i) => ({ ...i, tier: 2, only: ['grants'] }));
t('routes to the right radar and scores', () => {
  const out = classify(items);
  const grants = out.filter((x) => x.radar === 'grants');
  assert.ok(grants.length >= 1);
  assert.ok(grants[0].score > 40);
  assert.equal(grants[0].section, 'منح دراسية');
});
t('url key ignores tracking params and trailing slash', () => {
  const a = itemKeys({ link: 'https://ex.com/a?utm_source=x', title: 'One' })[0];
  const b = itemKeys({ link: 'https://ex.com/a/', title: 'Two' })[0];
  assert.equal(a, b);
});
t('title key normalises punctuation', () => {
  assert.equal(titleKey('Hello, World!'), titleKey('hello world'));
});
t('noise is pushed down', () => {
  const spam = scoreItem({ title: 'Sponsored crypto giveaway', summary: 'nft drop', tier: 1, published: new Date().toISOString() }, RADAR_BY_KEY.hirfa);
  const good = scoreItem({ title: 'Egypt startup raises seed funding', summary: 'MENA', tier: 1, published: new Date().toISOString() }, RADAR_BY_KEY.hirfa);
  assert.ok(good > spam);
});
t('instant only when urgent', () => {
  const urgent = classify([{ title: 'Applications open: fully funded fellowship deadline', link: 'https://ex.com/z', summary: '', tier: 1, only: ['grants'] }])[0];
  assert.equal(urgent.instant, true);
});

console.log('format');
const sample = [
  { title: 'Egyptian startup raises $2M seed round', link: 'https://ex.com/1', source: 'Wamda', published: new Date().toISOString(), section: 'مصر والمنطقة', radar: 'hirfa', score: 80 },
  { title: 'New design system release', link: 'https://ex.com/2', source: 'NN/g', published: new Date().toISOString(), section: 'تصميم وتكنولوجيا إبداعية', radar: 'special', score: 70 },
];
t('digest has header, sections and links', () => {
  const s = buildDigest(RADAR_BY_KEY.hirfa, sample);
  assert.match(s, /حرفة/);
  assert.match(s, /مصر والمنطقة/);
  assert.match(s, /href="https:\/\/ex.com\/1"/);
});
t('digest handles an empty week', () => {
  assert.match(buildDigest(RADAR_BY_KEY.papers, []), /مفيش جديد/);
});
t('instant message lists items', () => {
  assert.match(buildInstant(RADAR_BY_KEY.grants, sample), /جديد/);
});
t('daily feed groups by radar', () => {
  const s = buildDailyFeed(sample);
  assert.match(s, /الفيد الشخصي/);
  assert.match(s, /حرفة/);
  assert.match(s, /الرادارات المتخصصة/);
});
t('help, schedule and radar list render', () => {
  assert.match(helpText(), /\/status/);
  assert.match(scheduleText(), /21:00/);
  assert.match(radarsText(), /grants/);
});
t('escapes html in user-visible text', () => {
  assert.equal(esc('<b>&'), '&lt;b&gt;&amp;');
});

console.log('chunking');
t('long messages split under the telegram limit', () => {
  const body = Array.from({ length: 200 }, (_, i) => `• item ${i} ` + 'x'.repeat(40)).join('\n');
  const parts = chunk(body);
  assert.ok(parts.length > 1);
  for (const p of parts) assert.ok(p.length <= 3800);
  assert.equal(parts.join('').replace(/\s/g, '').length, body.replace(/\s/g, '').length);
});

console.log('config');
t('eight weekly radars plus the daily feed', () => {
  assert.equal(WEEKLY.length, 8);
  assert.equal(RADAR_BY_KEY.feed.weekday, null);
  const slots = WEEKLY.map((r) => `${r.weekday}-${r.hour}`);
  assert.equal(new Set(slots).size, slots.length, 'no two radars share a slot');
  for (const r of WEEKLY) assert.ok(r.weekday >= 0 && r.weekday <= 6 && r.hour >= 0 && r.hour <= 23, r.key);
});
t('every source declares a kind and tier', () => {
  for (const s of SOURCES) {
    assert.ok(s.id && s.label && s.kind && [1, 2, 3].includes(s.tier), s.id);
    if (s.kind === 'rss') assert.match(s.url, /^https:\/\//, s.id);
  }
});
t('cairo clock resolves', () => {
  const p = localParts(new Date('2026-12-05T12:00:00Z'));
  assert.equal(p.hour, 14);
  assert.equal(ymd(new Date('2026-12-05T22:30:00Z')), '2026-12-06');
});

console.log(`\n${pass} checks passed`);
