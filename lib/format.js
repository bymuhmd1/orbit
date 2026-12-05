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


export function scheduleText() {
  return [
    '<b>إيه اللي بيوصل من Orbit</b>',
    'مفيش إصدارات مجدولة. البث الفوري شغال على مدار اليوم: أي خبر جديد ومهم في أي رادار بيوصلك أول ما ينزل، واللي ينزل مع بعض بيتبعت في رسالة واحدة.',
    '',
    'ولو عايز رادار كامل حالًا: <code>/now الاسم</code>',
  ].join('\n');
}

export function helpText() {
  return [
    '<b>Orbit</b> — ثمانية رادارات أسبوعية.',
    '',
    '<b>الأوامر</b>',
    '/status — حالة البوت والرادارات الجاي',
    '/radars — الرادارات ومواعيدها',
    '/now &lt;اسم الرادار&gt; — يبعتلك عدد الرادار ده حالًا',
    '/sources — صحة المصادر',
    '/pause و /resume — إيقاف/تشغيل البث',
    '/lock — يقفل الشات ويرجع يطلب الكود',
    '',
    '<i>أي خبر جديد ومهم بيوصل لوحده أول ما ينزل. اللي ينزل مع بعض بيتبعت في رسالة واحدة.</i>',
  ].join('\n');
}

export function radarsText() {
  const lines = WEEKLY.map((r) => `${r.emoji} <b>${esc(r.name)}</b>\n<i>${esc(r.blurb)}</i>\n<code>${r.key}</code>`);
  return ['<b>الرادارات</b>', 'تقدر تسحب أي رادار حالًا بـ <code>/now الاسم</code>.', '', ...lines].join('\n\n');
}
