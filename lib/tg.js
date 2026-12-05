const LIMIT = 3800;

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function tgCall(method, payload = {}) {
  const token = process.env.BOT_TOKEN;
  if (!token) throw new Error('BOT_TOKEN is not set');
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000),
  });
  const j = await r.json().catch(() => null);
  if (!j || !j.ok) throw new Error(`telegram ${method} failed: ${j?.description || `HTTP ${r.status}`}`);
  return j.result;
}

export const sendMessage = (chatId, text, extra = {}) =>
  tgCall('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  });

export function chunk(text, limit = LIMIT) {
  const parts = [];
  let buf = '';
  for (const block of String(text).split('\n\n')) {
    const piece = (buf ? '\n\n' : '') + block;
    if ((buf + piece).length > limit) {
      if (buf) parts.push(buf);
      if (block.length > limit) {
        for (let i = 0; i < block.length; i += limit) parts.push(block.slice(i, i + limit));
        buf = '';
      } else buf = block;
    } else buf += piece;
  }
  if (buf) parts.push(buf);
  return parts;
}

export async function sendLong(chatId, text, extra = {}) {
  const parts = chunk(text);
  const ids = [];
  for (let i = 0; i < parts.length; i++) {
    const body = parts.length > 1 ? `${parts[i]}\n\n<i>${i + 1}/${parts.length}</i>` : parts[i];
    const res = await sendMessage(chatId, body, extra);
    ids.push(res?.message_id);
  }
  return ids;
}
