// Keeps this device's Health, Willpower, sessions, and notes matched with your other linked devices.
// Everything still saves on the device first, so the app works offline and catches up later.
window.AxisSync = (() => {
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const SERVER = LOCAL ? 'http://127.0.0.1:8798' : 'https://axis-sync.sporebound.workers.dev';
  const KEY = 'axis-sync-v1';
  const POLL = 5000;
  let link, store, onChange = () => {}, onStatus = () => {};
  let every = POLL, poll, repace = () => {};
  let busy = false, again = false, timer, status = 'idle';

  const read = () => { try { link = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { link = {}; } link.rev ||= {}; link.dirty ||= {}; };
  read();
  const keep = () => localStorage.setItem(KEY, JSON.stringify(link));
  const setStatus = s => { if (s !== status) { status = s; onStatus(); } };

  // Both devices changed the same thing. Writing keeps the lines from both; anything else takes one side.
  function merge(mine, theirs) {
    if (typeof mine === 'string' && typeof theirs === 'string') return lines(mine, theirs);
    if (mine === null || theirs === null) return mine ?? theirs; // an edit beats a delete, so no writing is lost
    if (typeof mine !== 'object' || typeof theirs !== 'object') return link.joining ? theirs : mine;
    const out = { ...(link.joining ? theirs : mine) };
    for (const f of ['text', 'dm']) if (typeof mine[f] === 'string' && typeof theirs[f] === 'string') out[f] = lines(mine[f], theirs[f]);
    return out;
  }
  function lines(mine, theirs) {
    if (mine.startsWith(theirs)) return mine;
    if (theirs.includes(mine)) return theirs;
    const have = new Set(theirs.split('\n'));
    const extra = mine.split('\n').filter(l => l.trim() && !have.has(l));
    return extra.length ? theirs + '\n' + extra.join('\n') : theirs;
  }

  async function post(path, body, keepalive) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000);
    try {
      const res = await fetch(SERVER + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal, keepalive });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || 'failed'), { status: res.status });
      return data;
    } finally { clearTimeout(t); }
  }

  async function sync(keepalive) {
    if (!link.code) return;
    if (busy) { again = true; return; }
    busy = true; again = false;
    const code = link.code, sent = {};
    // While joining, look before sending so this device never overwrites the shared copy.
    if (!link.joining) for (const k of Object.keys(link.dirty).slice(0, 100)) {
      if (store.get(k) === undefined) delete link.dirty[k];
      else sent[k] = JSON.stringify(store.get(k));
    }
    try {
      const changes = Object.entries(sent).map(([k, v]) => ({ k, v, base: link.rev[k] || 0 }));
      const { items, seq } = await post('/sync', { code, changes, since: link.since || 0 }, keepalive && JSON.stringify(changes).length < 50000);
      if (link.code !== code) return;
      const changed = [];
      for (const { k, v, rev } of items) {
        const old = link.rev[k] || 0;
        if (rev <= old) continue;
        link.rev[k] = rev;
        const mine = store.get(k), mineV = JSON.stringify(mine);
        if (mineV === v) { delete link.dirty[k]; continue; }
        if (sent[k] === v) continue; // ours arrived, but it has been edited again since: stays waiting to send
        const theirs = JSON.parse(v);
        const next = link.dirty[k] && mine !== undefined ? merge(mine, theirs) : theirs;
        if (JSON.stringify(next) === v) delete link.dirty[k];
        if (JSON.stringify(next) !== mineV) { store.set(k, next); changed.push(k); }
      }
      link.since = seq;
      const joined = link.joining;
      delete link.joining;
      if (joined || Object.keys(link.dirty).length) again = true;
      keep();
      setStatus('ok');
      if (changed.length) onChange(changed);
    } catch (e) {
      again = false;
      if (link.code === code) setStatus(e.status === 404 ? 'lost' : 'offline');
    } finally {
      busy = false;
      if (again) later(300);
    }
  }
  const later = ms => { clearTimeout(timer); timer = setTimeout(() => sync(), ms); };
  const markAll = () => { link.dirty = {}; link.rev = {}; link.since = 0; for (const k of store.keys()) link.dirty[k] = 1; };

  return {
    start(s, changed, statusChanged) {
      store = s; onChange = changed; onStatus = statusChanged; sync();
      const loop = () => { poll = setTimeout(() => { if (!document.hidden) sync(); loop(); }, every); };
      repace = () => { clearTimeout(poll); loop(); }; loop();
      document.addEventListener('visibilitychange', () => sync(document.hidden));
      window.addEventListener('online', () => sync());
      window.addEventListener('storage', e => { if (e.key === KEY) { read(); onStatus(); } });
    },
    touch(k) { if (!link.code) return; link.dirty[k] = 1; keep(); later(/^(show|play|timer):/.test(k) ? 60 : 700); },
    pace(ms) { ms ||= POLL; if (ms !== every) { every = ms; repace(); } }, // faster while a game is running
    async create() {
      const { code } = await post('/rooms', {});
      link = { code, rev: {}, dirty: {} }; markAll(); keep(); await sync();
      return code;
    },
    async join(code) {
      code = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      await post('/sync', { code, changes: [] }); // throws if the code is wrong
      link = { code, rev: {}, dirty: {}, joining: true }; markAll(); keep(); await sync();
    },
    unlink() { link = { rev: {}, dirty: {} }; localStorage.removeItem(KEY); status = 'idle'; onStatus(); },
    now: () => sync(),
    get code() { return link.code || ''; },
    get status() { return status; },
    get waiting() { return Object.keys(link.dirty).length; },
  };
})();
