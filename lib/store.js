// State lives OUTSIDE the code repo: a JSON file in a separate GitHub repo
// (GH_STATE_REPO) written through the Contents API. Local dev falls back to a file.
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://api.github.com';
const FILE = 'state.json';
const LOCAL = process.env.ORBIT_LOCAL_STATE || '';

export function defaultState() {
  return {
    owner: null,
    ownerSince: null,
    paused: false,
    seen: {},
    buffers: {},
    lastDigest: {},
    lastFeed: '',
    instantWindow: {},
    health: {},
    attempts: {},
    stats: { ticks: 0, sent: 0, lastTickAt: null, lastError: null },
  };
}

function merge(s) {
  const d = defaultState();
  return { ...d, ...(s || {}), stats: { ...d.stats, ...((s && s.stats) || {}) } };
}

function ghHeaders() {
  const t = process.env.GH_STATE_TOKEN;
  if (!t) throw new Error('GH_STATE_TOKEN is not set');
  return {
    authorization: `Bearer ${t}`,
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'orbit-bot',
    'content-type': 'application/json',
  };
}

export async function loadState() {
  if (LOCAL) {
    try { return merge(JSON.parse(await readFile(LOCAL, 'utf8'))); } catch { return defaultState(); }
  }
  const repo = process.env.GH_STATE_REPO;
  if (!repo) return defaultState();
  const r = await fetch(`${API}/repos/${repo}/contents/${FILE}`, { headers: ghHeaders(), signal: AbortSignal.timeout(15000) });
  if (r.status === 404) return defaultState();
  if (!r.ok) throw new Error(`state read failed: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  const raw = Buffer.from(j.content || '', 'base64').toString('utf8');
  try { return merge(JSON.parse(raw)); } catch { return defaultState(); }
}

export async function saveState(state) {
  const body = JSON.stringify(state);
  if (LOCAL) { await writeFile(LOCAL, body); return { local: true }; }
  const repo = process.env.GH_STATE_REPO;
  if (!repo) throw new Error('GH_STATE_REPO is not set');
  const path = `${API}/repos/${repo}/contents/${FILE}`;
  let sha;
  const cur = await fetch(path, { headers: ghHeaders(), signal: AbortSignal.timeout(15000) });
  if (cur.ok) sha = (await cur.json()).sha;
  const put = await fetch(path, {
    method: 'PUT',
    headers: ghHeaders(),
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      message: `state ${new Date().toISOString()}`,
      content: Buffer.from(body).toString('base64'),
      ...(sha ? { sha } : {}),
    }),
  });
  if (!put.ok) throw new Error(`state write failed: HTTP ${put.status} ${(await put.text()).slice(0, 200)}`);
  return await put.json();
}

export function pruneSeen(seen, days = 45) {
  const cut = Date.now() - days * 864e5;
  const out = {};
  for (const [k, v] of Object.entries(seen || {})) {
    const t = Date.parse(v);
    if (Number.isFinite(t) && t >= cut) out[k] = v;
  }
  return out;
}
