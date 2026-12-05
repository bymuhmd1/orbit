// Local check of the password gate + owner binding, with Telegram stubbed out.
import { writeFile, rm } from 'node:fs/promises';
process.env.ORBIT_LOCAL_STATE = '/tmp/orbit-gate-state.json';
process.env.BOT_SECRET = 'Maven2027!';
process.env.BOT_TOKEN = 'test-token';

const sent = [];
globalThis.fetch = async (url, opts = {}) => {
  const body = JSON.parse(opts.body || '{}');
  sent.push({ method: String(url).split('/').pop(), chat: body.chat_id, text: body.text });
  return { ok: true, json: async () => ({ ok: true, result: { message_id: sent.length } }) };
};

await rm(process.env.ORBIT_LOCAL_STATE, { force: true });
const { default: handler } = await import('../api/telegram.js');

const call = async (chatId, text) => {
  const req = { method: 'POST', body: { message: { chat: { id: chatId }, text } }, headers: {} };
  let code = 0;
  const res = { status(c) { code = c; return this; }, json() { return this; }, send() { return this; } };
  await handler(req, res);
  return code;
};

const assert = (cond, msg) => { if (!cond) { console.error('FAIL', msg); process.exit(1); } console.log('  ok ', msg); };

await call(111, '/start');
assert(sent.at(-1).text.includes('كود الدخول'), 'first /start asks for the code');

await call(111, 'wrong-code');
assert(sent.at(-1).text.includes('كود الدخول'), 'wrong code is refused');

await call(111, 'Maven2027!');
assert(sent.at(-1).text.includes('Orbit جاهز'), 'correct code binds the owner');

const before = sent.length;
await call(222, '/start');
assert(sent.at(-1).text.includes('مش مسجل'), 'a different chat is rejected');

await call(111, '/help');
assert(sent.at(-1).text.includes('/status'), 'owner gets help');

await call(111, '/lock');
await call(111, '/status');
assert(sent.at(-1).text.includes('كود الدخول'), 'after /lock the gate is back');

console.log('\ngate checks passed');
