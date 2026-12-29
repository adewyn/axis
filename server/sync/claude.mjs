// Claude's side of the app: read what the DM wrote, and leave suggestions in the script.
//   node claude.mjs read [s1]                               print the script, with section ids
//   node claude.mjs suggest s1 <after-id> <kind> "text"     kind: story, players, dm, scene, or comment
//   node claude.mjs dismiss <id>                           hide one of my own suggestions that is out of date
//   node claude.mjs edit <id> "find" "replace"            change one phrase in a section, only when the DM asked
//   node claude.mjs move <id> <after-id>                    move a section, only when the DM asked
//   node claude.mjs pages                                   pages and notes the DM added
// Add --local to use the test server. The link code comes from the database and is never printed.
import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
const here = new URL('.', import.meta.url).pathname.replace(/%20/g, ' ');
const args = process.argv.slice(2).filter(a => a !== '--local'), local = process.argv.includes('--local');
const server = local ? 'http://127.0.0.1:8798' : 'https://axis-sync.sporebound.workers.dev';
const sql = q => JSON.parse(execFileSync('npx', ['wrangler@4', 'd1', 'execute', 'axis-sync', local ? '--local' : '--remote', '--json', '--command', q], { cwd: here, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))[0].results;
const rooms = sql('SELECT r.code, COUNT(i.k) AS n FROM rooms r LEFT JOIN items i ON i.code = r.code GROUP BY r.code ORDER BY n DESC');
if (!rooms.length) { console.log('No linked devices yet.'); process.exit(1); }
if (rooms.length > 1) console.log(`(${rooms.length} link codes exist; using the one with the most writing)`);
const code = rooms[0].code;
const post = async changes => { const r = await fetch(server + '/sync', { method: 'POST', body: JSON.stringify({ code, changes, since: 0 }) }); if (!r.ok) throw new Error('server said ' + r.status); return (await r.json()).items; };
const saved = Object.fromEntries((await post([])).map(i => [i.k, JSON.parse(i.v)]));
globalThis.window = {}; for (const f of ['data', 'entries', 'scripts']) (0, eval)(readFileSync(here + '../../' + f + '.js', 'utf8'));
const D = window.AXIS, [cmd, key, after, kind, text] = args;
const blocks = {};
for (const [s, bs] of Object.entries(D.scripts)) bs.forEach((b, i) => { blocks[b.id] = { s, type: b.type, text: b.text, at: (i + 1) * 1000 }; });
for (const [k, v] of Object.entries(saved)) if (k.startsWith('block:')) blocks[k.slice(6)] = v;
const of = s => Object.entries(blocks).filter(([, b]) => b && b.s === s).sort((a, b) => a[1].at - b[1].at);
if (cmd === 'read') {
  for (const s of key ? [key] : [...new Set(Object.values(blocks).filter(Boolean).map(b => b.s))]) {
    console.log(`\n=== ${s} ${saved['session:' + s.replace(/^x/, '')]?.title || saved['session:' + s]?.title || ''}`);
    for (const [id, b] of of(s)) console.log(`[${id} ${b.type}${saved['block:' + id] ? ' *' : ''}] ${b.text}`);
    if (saved['notes:' + s]) console.log('[after the session] ' + saved['notes:' + s]);
  }
  for (const [k, v] of Object.entries(saved)) if (/^(hp|wp|answer|sug):/.test(k)) console.log(k, k.startsWith('sug') ? v?.state || 'open' : v);
} else if (cmd === 'pages') {
  for (const [k, v] of Object.entries(saved)) if (/^(entry|note):/.test(k) && v) console.log(k, v);
} else if (cmd === 'suggest') {
  if (!['story', 'players', 'dm', 'scene', 'comment'].includes(kind) || text === undefined) throw new Error('usage: suggest <session> <after-id> <kind> "text"');
  if (!blocks[after] || blocks[after].s !== key) throw new Error('no section ' + after + ' in ' + key);
  const k = 'sug:c' + Date.now().toString(36);
  await post([{ k, v: JSON.stringify({ s: key, after, as: kind, text }), base: 0 }]);
  console.log('left', k);
} else if (cmd === 'dismiss') {
  const item = (await post([])).find(i => i.k === 'sug:' + key); if (!item) throw new Error('no suggestion ' + key);
  await post([{ k: item.k, v: JSON.stringify({ ...JSON.parse(item.v), state: 'dismissed' }), base: item.rev }]);
  console.log('dismissed', key);
} else if (cmd === 'edit' || cmd === 'move') {
  const id = key, b = blocks[id]; if (!b) throw new Error('no section ' + id);
  const item = (await post([])).find(i => i.k === 'block:' + id), v = { ...b };
  if (cmd === 'edit') { if (b.text.split(after).length !== 2) throw new Error('that phrase must appear exactly once'); v.text = b.text.replace(after, () => kind); }
  else { const l = of(b.s).filter(([x]) => x !== id), i = l.findIndex(([x]) => x === after); if (i < 0) throw new Error('no section ' + after); v.at = (l[i][1].at + (l[i + 1]?.[1].at ?? l[i][1].at + 1000)) / 2; }
  await post([{ k: 'block:' + id, v: JSON.stringify(v), base: item?.rev || 0 }]);
  const now = JSON.parse((await post([])).find(i => i.k === 'block:' + id).v); console.log(JSON.stringify(now) === JSON.stringify(v) ? 'saved ' + id : 'NOT saved: it changed on another device, try again');
} else console.log('read, suggest, dismiss, edit, move, or pages');
