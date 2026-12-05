// POST /api/feed - push a ready-made feed into the owner's Telegram chat.
// Auth: header x-feed-secret must match FEED_SECRET.
import { loadState } from '../lib/store.js';
import { chunk, tgCall } from '../lib/tg.js';

const MAX_CHARS = 20000;

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'object') return body;
  try {
    return JSON.parse(String(body));
  } catch (e) {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'POST only' });
    return;
  }

  const secret = process.env.FEED_SECRET || '';
  const got = req.headers['x-feed-secret'] || '';
  if (!secret || got !== secret) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }

  const body = parseBody(req.body);
  const text = String(body.text || '').trim();
  if (!text) {
    res.status(400).json({ ok: false, error: 'text required' });
    return;
  }
  if (text.length > MAX_CHARS) {
    res.status(413).json({ ok: false, error: 'text too long', max: MAX_CHARS });
    return;
  }

  let state;
  try {
    state = await loadState();
  } catch (e) {
    res.status(500).json({ ok: false, error: 'state load failed', detail: String(e && e.message || e) });
    return;
  }

  const chatId = state && state.owner;
  if (!chatId) {
    res.status(409).json({ ok: false, error: 'no owner chat registered' });
    return;
  }

  const parts = chunk(text);
  const ids = [];
  try {
    for (let i = 0; i < parts.length; i++) {
      const body = parts.length > 1 ? `${parts[i]}\n\n(${i + 1}/${parts.length})` : parts[i];
      const sent = await tgCall('sendMessage', {
        chat_id: chatId,
        text: body,
        disable_web_page_preview: true,
      });
      ids.push(sent && sent.message_id);
    }
  } catch (e) {
    res.status(502).json({ ok: false, error: String(e && e.message || e), sent: ids });
    return;
  }

  res.status(200).json({ ok: true, parts: parts.length, message_ids: ids, chars: text.length });
}
