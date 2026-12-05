import { loadState } from '../lib/store.js';
import { sendLong } from '../lib/tg.js';

// Delivery endpoint for the MAVEN Personal Social Intelligence agent: it posts a
// finished edition here and Orbit delivers it to the owner's chat, split into
// Telegram-sized messages. Auth is the x-feed-secret header (FEED_SECRET).
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'method not allowed' });
    return;
  }
  const secret = process.env.FEED_SECRET || '';
  const got = req.headers['x-feed-secret'] || '';
  if (!secret || got !== secret) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text) {
    res.status(400).json({ ok: false, error: 'text is required' });
    return;
  }
  try {
    const state = await loadState();
    if (!state.owner) {
      res.status(409).json({ ok: false, error: 'no owner is bound to the bot yet' });
      return;
    }
    let ids;
    try {
      ids = await sendLong(state.owner, text);
    } catch (e) {
      // A malformed HTML entity in the edition should not lose the message.
      if (!/parse entities|can't parse|unsupported start tag/i.test(String(e?.message || e))) throw e;
      ids = await sendLong(state.owner, text, { parse_mode: undefined });
    }
    res.status(200).json({ ok: true, parts: ids.length, message_ids: ids });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e?.message || e) });
  }
}
