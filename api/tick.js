import { runTick } from '../lib/engine.js';

export default async function handler(req, res) {
  const secret = process.env.TICK_SECRET || '';
  const got = req.headers['x-tick-secret'] || req.query?.secret || '';
  const byVercelCron = req.headers['x-vercel-cron'] === '1';
  if (!byVercelCron && (!secret || got !== secret)) {
    res.status(401).json({ ok: false, error: 'unauthorized' });
    return;
  }
  const dryRun = req.query?.dry === '1';
  try {
    const out = await runTick({ dryRun });
    res.status(200).json(out);
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e?.message || e) });
  }
}
