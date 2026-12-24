// Axis sync: keeps the phone and Mac apps on the same Health, Willpower, sessions, and notes.
// Devices that share a link code share one set of items. Deploy from this folder: npx wrangler@4 deploy
//
//   POST /rooms                      ->  { code }    make a new link code
//   POST /sync  { code, changes, since }  ->  { items, seq }   send changes, get back whatever is new
//
// Every save gets the next number in line (seq), so a device only asks for what came after its last one.
//
// Each change says which version it was based on ("base"). If another device got there first, the change is
// refused and the newer item comes back, so the app can merge the two instead of losing one.

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I/L
const CODE_LEN = 10;
const KEY = /^(hp|wp|notes|session|block|entry|note|sug|answer|timer|show|play|look):[A-Za-z0-9_-]{1,40}$/;
const MAX_BODY = 500_000, MAX_VALUE = 100_000, MAX_CHANGES = 100, MAX_ITEMS = 5000;
const ORIGIN = /^(https:\/\/adewyn\.github\.io|http:\/\/(localhost|127\.0\.0\.1):8797)$/;

const newCode = () => {
  // Skip the top few byte values so every letter is equally likely.
  const top = 256 - (256 % ALPHABET.length);
  let out = '';
  while (out.length < CODE_LEN) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < top && out.length < CODE_LEN) out += ALPHABET[b % ALPHABET.length];
  return out;
};

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (ORIGIN.test(origin)) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
    const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method !== 'POST') return json({ error: 'not found' }, 404);
    const path = new URL(req.url).pathname;
    const ip = req.headers.get('CF-Connecting-IP') || 'unknown';

    if (path === '/rooms') {
      if (!(await env.CREATE_LIMIT.limit({ key: ip })).success) return json({ error: 'slow down' }, 429);
      const code = newCode();
      await env.DB.prepare('INSERT INTO rooms (code, made) VALUES (?, ?)').bind(code, Date.now()).run();
      return json({ code });
    }

    if (path === '/sync') {
      if (!(await env.SYNC_LIMIT.limit({ key: ip })).success) return json({ error: 'slow down' }, 429);
      const text = await req.text();
      if (text.length > MAX_BODY) return json({ error: 'too big' }, 413);
      let body;
      try { body = JSON.parse(text); } catch { return json({ error: 'bad request' }, 400); }
      const code = String(body?.code || '');
      const changes = body?.changes ?? [];
      const since = Number.isInteger(body?.since) ? body.since : 0;
      const ok = Array.isArray(changes) && changes.length <= MAX_CHANGES &&
        changes.every(c => c && KEY.test(c.k) && typeof c.v === 'string' && c.v.length <= MAX_VALUE && Number.isInteger(c.base) && c.base >= 0);
      if (!ok) return json({ error: 'bad request' }, 400);
      if (!(await env.DB.prepare('SELECT 1 FROM rooms WHERE code = ?').bind(code).first())) return json({ error: 'no such code' }, 404);

      const save = env.DB.prepare(
        `INSERT INTO items (code, k, v, rev, seq)
           SELECT ?1, ?2, ?3, 1, (SELECT COALESCE(MAX(seq), 0) + 1 FROM items WHERE code = ?1) WHERE EXISTS (SELECT 1 FROM items WHERE code = ?1 AND k = ?2)
             OR (SELECT COUNT(*) FROM items WHERE code = ?1) < ${MAX_ITEMS}
         ON CONFLICT (code, k) DO UPDATE SET v = excluded.v, rev = items.rev + 1, seq = excluded.seq WHERE items.rev = ?4`);
      const all = env.DB.prepare('SELECT k, v, rev, seq FROM items WHERE code = ? AND seq > ? ORDER BY seq').bind(code, since);
      const res = await env.DB.batch([...changes.map(c => save.bind(code, c.k, c.v, c.base)), all]);
      const items = res[res.length - 1].results;
      return json({ items, seq: items.length ? items[items.length - 1].seq : since });
    }
    return json({ error: 'not found' }, 404);
  },
};
