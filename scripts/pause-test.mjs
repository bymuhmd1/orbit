// Verifies the temporary radar-edition hold: slot is covered, nothing is sent.
import fs from 'node:fs/promises';
process.env.ORBIT_LOCAL_STATE = '/tmp/orbit-pause-state.json';
process.env.BOT_SECRET = 'Maven2027!';
process.env.BOT_TOKEN = 'test-token';
const sent = [];
globalThis.fetch = async (url, opts = {}) => {
  const body = JSON.parse(opts.body || '{}');
  if (body.text) sent.push(body.text);
  return { ok: true, json: async () => ({ ok: true, result: { message_id: sent.length } }) };
};
await fs.writeFile(process.env.ORBIT_LOCAL_STATE, JSON.stringify({
  owner: 111,
  lastDigest: { grants: '2026-11-29' },
  buffers: { grants: [{ title: 'منحة تجريبية', url: 'https://e.com/x', source: 's4d', published: '2026-12-06T06:00:00Z', score: 5, fk: 'k1' }] },
  seen: {},
}));
const { runTick } = await import('../lib/engine.js');
const out = await runTick({ now: new Date('2026-12-06T10:05:00+02:00') });
const st = JSON.parse(await fs.readFile(process.env.ORBIT_LOCAL_STATE, 'utf8'));
const grantsDigest = out.digests.find((d) => d.radar === 'grants');
const ok = grantsDigest && grantsDigest.held === 'paused' && sent.length === 0 && st.lastDigest.grants === '2026-12-06' && (st.buffers.grants || []).length === 1;
console.log(JSON.stringify({ digests: out.digests, sentCount: sent.length, lastDigest: st.lastDigest.grants, bufferLen: (st.buffers.grants || []).length, pass: Boolean(ok) }));
process.exit(ok ? 0 : 1);
