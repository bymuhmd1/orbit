import { loadState, saveState } from '../lib/store.js';
import { sendLong, sendMessage, esc } from '../lib/tg.js';
import { helpText, radarsText, scheduleText } from '../lib/format.js';
import { radarNow, feedNow, runTick } from '../lib/engine.js';
import { RADAR_BY_KEY, ALIASES, WEEKLY } from '../lib/radars.js';
import { ymd, localParts, arDate, hhmm, AR_DAYS } from '../lib/time.js';
import { SOURCES } from '../lib/sources.js';

const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 10 * 60e3;

function attemptState(state, chatId) {
  const now = Date.now();
  const rec = state.attempts?.[chatId] || { n: 0, first: now };
  if (now - rec.first > ATTEMPT_WINDOW_MS) return { n: 0, first: now };
  return rec;
}

async function statusText(state) {
  const p = localParts();
  const upcoming = WEEKLY
    .map((r) => ({ r, delta: ((r.weekday - p.weekday + 7) % 7) }))
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 4)
    .map(({ r, delta }) => {
      const when = delta === 0 ? (p.hour < r.hour ? `النهاردة ${String(r.hour).padStart(2, '0')}:00` : `ال${AR_DAYS[r.weekday]} الجاي`) : `بعد ${delta} يوم`;
      return `${r.emoji} ${esc(r.name)} — ${when}`;
    });
  const health = Object.entries(state.health || {});
  const bad = health.filter(([, v]) => !v.ok).map(([k]) => k);
  const buf = Object.entries(state.buffers || {}).map(([k, v]) => `${k}:${v.length}`).join(' · ') || 'فاضي';
  return [
    `<b>Orbit</b> · ${arDate()} ${hhmm()}`,
    `<i>الحالة: ${state.paused ? 'متوقف (/resume)' : 'شغال'} · المصادر الشغالة: ${health.filter(([, v]) => v.ok).length}/${SOURCES.length}</i>`,
    '',
    '<b>الجاي</b>',
    ...upcoming,
    '',
    `<b>مخزون الرادارات</b>\n<i>${esc(buf)}</i>`,
    bad.length ? `\n<b>مصادر بايظة</b>\n<i>${esc(bad.slice(0, 8).join(', '))}</i>` : '',
  ].filter(Boolean).join('\n');
}

async function sourcesText(state) {
  const rows = SOURCES.map((s) => {
    const h = state.health?.[s.id];
    const mark = !h ? '•' : h.ok ? '✅' : '⚠️';
    const extra = h ? (h.ok ? `${h.count}` : `${h.error || ''}`.slice(0, 40)) : 'لسه';
    return `${mark} <code>${s.id}</code> ${esc(s.label)} — ${esc(extra)}`;
  });
  return `<b>المصادر</b>\n<i>${rows.filter((r) => r.includes('⚠️')).length} مصدر فيه مشكلة</i>\n\n${rows.join('\n')}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(200).json({ ok: true }); return; }
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && req.headers['x-telegram-bot-api-secret-token'] !== secret) {
    res.status(401).json({ ok: false });
    return;
  }
  const update = req.body || {};
  const msg = update.message || update.edited_message || update.channel_post;
  const text = String(msg?.text || '').trim();
  const chatId = msg?.chat?.id;
  if (!chatId || !text) { res.status(200).json({ ok: true }); return; }

  try {
    const state = await loadState();
    const owner = state.owner;
    const secretCode = process.env.BOT_SECRET || '';

    // ---- password gate ----------------------------------------------------
    if (!owner) {
      if (text === secretCode && secretCode) {
        state.owner = chatId;
        state.ownerSince = new Date().toISOString();
        delete state.attempts?.[chatId];
        await saveState(state);
        await sendLong(chatId, [
          '<b>Orbit جاهز.</b>',
          '',
          'الرادارات الأسبوعية والفيد الشخصي بقوا هنا بدل الإيميل. أي خبر جديد ومهم بيوصل لوحده أول ما ينزل، واللي ينزل مع بعض بيتبعت في رسالة واحدة.',
          '',
          '<b>المواعيد</b>',
          scheduleText(),
          '',
          '<i>/help للأوامر · /pause لإيقاف البث</i>',
        ].join('\n'));
        res.status(200).json({ ok: true });
        return;
      }
      const rec = attemptState(state, chatId);
      rec.n += 1;
      state.attempts = { ...(state.attempts || {}), [chatId]: rec };
      await saveState(state).catch(() => {});
      if (rec.n > MAX_ATTEMPTS) {
        res.status(200).json({ ok: true });
        return;
      }
      await sendMessage(chatId, 'ابعت كود الدخول. البوت مقفول لحد ما يتأكد إنه إنت.');
      res.status(200).json({ ok: true });
      return;
    }

    if (String(chatId) !== String(owner)) {
      await sendMessage(chatId, 'الشات ده مش مسجل على Orbit.').catch(() => {});
      res.status(200).json({ ok: true });
      return;
    }

    // ---- commands ---------------------------------------------------------
    const [rawCmd, ...args] = text.split(/\s+/);
    const cmd = rawCmd.toLowerCase().replace(/@\w+$/, '');

    if (cmd === '/start' || cmd === '/help') {
      await sendLong(chatId, `${helpText()}\n\n<b>المواعيد</b>\n${scheduleText()}`);
    } else if (cmd === '/status') {
      await sendLong(chatId, await statusText(state));
    } else if (cmd === '/radars') {
      await sendLong(chatId, radarsText());
    } else if (cmd === '/sources') {
      await sendLong(chatId, await sourcesText(state));
    } else if (cmd === '/pause') {
      state.paused = true;
      await saveState(state);
      await sendMessage(chatId, 'اتوقف. مش هبعت حاجة لحد /resume.');
    } else if (cmd === '/resume') {
      state.paused = false;
      await saveState(state);
      await sendMessage(chatId, 'رجع يشتغل. اللي فاتني هيتجمع وأبعته في أقرب دورة.');
    } else if (cmd === '/lock') {
      state.owner = null;
      await saveState(state);
      await sendMessage(chatId, 'اتقفل. ابعت الكود تاني عشان تفتحه.');
    } else if (cmd === '/now') {
      const key = ALIASES[(args[0] || '').toLowerCase()] || (args[0] || '').toLowerCase();
      if (!RADAR_BY_KEY[key]) {
        await sendMessage(chatId, `مش فاهم الرادار: ${esc(args[0] || '')}\nجرّب: ${Object.keys(RADAR_BY_KEY).join(' · ')}`);
      } else {
        await sendMessage(chatId, `بجمع ${RADAR_BY_KEY[key].name}… ثانية`);
        const { text: body } = await radarNow(key);
        await sendLong(chatId, body);
      }
    } else if (cmd === '/feed') {
      await sendMessage(chatId, 'بجهّز الفيد…');
      const { text: body } = await feedNow();
      await sendLong(chatId, body);
    } else if (cmd === '/tick') {
      const out = await runTick();
      await sendMessage(chatId, `شغّلت دورة: ${out.collected} عنصر · ${out.fresh} جديد · أرسلت ${out.instant.length + out.digests.length + (out.feed ? 1 : 0)} رسالة${out.errors.length ? ` · أخطاء: ${esc(out.errors.join(' | ').slice(0, 120))}` : ''}`);
    } else if (cmd === '/test') {
      await sendLong(chatId, `✅ الاختبار وصل ${arDate()} ${hhmm()}`);
    } else {
      await sendMessage(chatId, 'مش أمر معروف. /help');
    }
    // opportunistic catch-up: if the scheduler has been quiet, run a tick now
    const last = state.stats?.lastTickAt ? Date.parse(state.stats.lastTickAt) : 0;
    if (!process.env.ORBIT_LOCAL_STATE && !state.paused && Date.now() - last > 10 * 60e3) {
      try { await runTick(); } catch (e) { console.error('opportunistic tick failed', e?.message); }
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('telegram handler failed', e);
    res.status(200).json({ ok: false, error: String(e?.message || e) });
  }
}
