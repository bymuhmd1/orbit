import { esc } from './tg.js';
import { arDate, AR_DAYS, localParts } from './time.js';
import { WEEKLY, RADAR_BY_KEY } from './radars.js';

const attr = (u) => esc(String(u || '')).replace(/"/g, '&quot;');
const cut = (s, n = 150) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};
const dmy = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = localParts(d);
  return `${p.day}/${p.month}`;
};

export function itemLine(it, { withMeta = true } = {}) {
  const line = `• <a href="${attr(it.link)}">${esc(cut(it.title))}</a>`;
  if (!withMeta) return line;
  const meta = [it.source ? esc(it.source) : '', dmy(it.published)].filter(Boolean).join(' · ');
  return meta ? `${line}\n   <i>${meta}</i>` : line;
}

function sectionBlocks(items) {
  const groups = new Map();
  for (const it of items) {
    const k = it.section || 'أخرى';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(it);
  }
  const blocks = [];
  for (const [label, arr] of groups) {
    blocks.push(`<b>${esc(label)}</b>\n${arr.map((x) => itemLine(x)).join('\n')}`);
  }
  return blocks;
}

export function buildInstant(radar, items) {
  const head = `${radar.emoji} <b>${esc(radar.name)}</b> · جديد\n<i>${arDate()} · ${items.length} عنصر</i>`;
  return [head, ...items.slice(0, 6).map((x) => itemLine(x))].join('\n\n');
}

export function buildDigest(radar, items, { alreadySent = [] } = {}) {
  const fresh = items.filter((i) => !i.inFeed);
  const seenBefore = items.filter((i) => i.inFeed);
  const head = [
    `${radar.emoji} <b>${esc(radar.name)}</b>`,
    `<i>${arDate()} · ${esc(radar.blurb)}</i>`,
    `<i>${fresh.length} عنصر جديد${seenBefore.length ? ` · ${seenBefore.length} اتكلمنا عنهم في الفيد` : ''}</i>`,
  ].join('\n');
  if (!fresh.length) {
    const tail = seenBefore.length
      ? `\n\n<b>جرى في الفيد اليومي</b>\n${seenBefore.slice(0, 8).map((x) => `• ${esc(cut(x.title, 110))}`).join('\n')}`
      : '\n\nمفيش جديد يستاهل النهاردة. الرادار شغال وبيتابع.';
    return `${head}${tail}`;
  }
  const blocks = sectionBlocks(fresh);
  let body = `${head}\n\n${blocks.join('\n\n')}`;
  if (seenBefore.length) {
    body += `\n\n<b>جرى في الفيد اليومي</b>\n${seenBefore.slice(0, 8).map((x) => `• ${esc(cut(x.title, 110))}`).join('\n')}`;
  }
  return body;
}

export function buildDailyFeed(items) {
  const head = [
    `🌙 <b>الفيد الشخصي</b>`,
    `<i>${arDate()} · أهم ${items.length} حاجة في مساراتك</i>`,
  ].join('\n');
  if (!items.length) return `${head}\n\nمفيش جديد النهاردة.`;
  const groups = new Map();
  for (const it of items) {
    const k = it.radar;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(it);
  }
  const blocks = [];
  for (const [k, arr] of groups) {
    const r = RADAR_BY_KEY[k];
    blocks.push(`${r ? r.emoji : '•'} <b>${esc(r ? r.name : k)}</b>\n${arr.map((x) => itemLine(x)).join('\n')}`);
  }
  return `${head}\n\n${blocks.join('\n\n')}`;
}

export function scheduleText() {
  const rows = WEEKLY.map((r) => `${r.emoji} <b>${esc(r.name)}</b> — ${AR_DAYS[r.weekday]} ${String(r.hour).padStart(2, '0')}:00`);
  rows.push(`🌙 <b>الفيد الشخصي</b> — كل يوم 21:00`);
  return rows.join('\n');
}

export function helpText() {
  return [
    '<b>Orbit</b> — الرادارات والفيد الشخصي.',
    '',
    '<b>الأوامر</b>',
    '/status — حالة البوت والرادارات الجاي',
    '/radars — الرادارات ومواعيدها',
    '/now &lt;اسم الرادار&gt; — يبعتلك عدد الرادار ده حالًا',
    '/feed — الفيد الشخصي حالًا',
    '/sources — صحة المصادر',
    '/pause و /resume — إيقاف/تشغيل البث',
    '/lock — يقفل الشات ويرجع يطلب الكود',
    '',
    '<i>أي خبر جديد ومهم بيوصل لوحده أول ما ينزل. اللي ينزل مع بعض بيتبعت في رسالة واحدة.</i>',
  ].join('\n');
}

export function radarsText() {
  const lines = WEEKLY.map((r) => `${r.emoji} <b>${esc(r.name)}</b> — ${AR_DAYS[r.weekday]} ${String(r.hour).padStart(2, '0')}:00\n<i>${esc(r.blurb)}</i>\n<code>${r.key}</code>`);
  lines.push(`🌙 <b>الفيد الشخصي</b> — كل يوم 21:00\n<i>${esc(RADAR_BY_KEY.feed.blurb)}</i>\n<code>feed</code>`);
  return lines.join('\n\n');
}
